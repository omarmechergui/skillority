import prisma from '../config/database.js';
import crypto from 'crypto';

function isQuestionAnswerCorrect(q, selected) {
  if (selected === undefined || selected === null) return false;

  // Resolve expected correct option index if present
  const expectedIndex = q.correctOptionIndex !== undefined
    ? Number(q.correctOptionIndex)
    : (typeof q.correctAnswer === 'number' ? q.correctAnswer : -1);

  // Resolve expected correct answer text if present
  let expectedText = undefined;
  if (typeof q.correctAnswer === 'string') {
    expectedText = q.correctAnswer;
  } else if (Array.isArray(q.options) && expectedIndex >= 0 && expectedIndex < q.options.length) {
    expectedText = q.options[expectedIndex];
  }

  // 1. Direct number comparison (selected index === expected index)
  if (typeof selected === 'number' && expectedIndex >= 0 && selected === expectedIndex) {
    return true;
  }

  // 2. String comparison
  if (typeof selected === 'string') {
    const trimmed = selected.trim();
    // 2a. Selected is numeric string matching expected index (e.g. "1" === 1)
    if (expectedIndex >= 0 && !isNaN(trimmed) && Number(trimmed) === expectedIndex) {
      return true;
    }
    // 2b. Selected is option text matching expected option text
    if (expectedText && trimmed.toLowerCase() === expectedText.trim().toLowerCase()) {
      return true;
    }
    // 2c. Selected matches option text at expectedIndex
    if (Array.isArray(q.options) && expectedIndex >= 0 && q.options[expectedIndex] && q.options[expectedIndex].trim().toLowerCase() === trimmed.toLowerCase()) {
      return true;
    }
    // 2d. Selected is option text that can be found in options array
    if (Array.isArray(q.options) && expectedIndex >= 0) {
      const selectedIdx = q.options.findIndex(opt => typeof opt === 'string' && opt.trim().toLowerCase() === trimmed.toLowerCase());
      if (selectedIdx === expectedIndex) {
        return true;
      }
    }
  }

  // 3. Fallback direct equality with q.correctAnswer
  if (q.correctAnswer !== undefined && selected === q.correctAnswer) {
    return true;
  }

  return false;
}

export async function submitChapterQuiz(userId, chapterId, answers) {
  const chapter = await prisma.chapter.findUnique({
    where: { id: chapterId },
    include: { course: true },
  });
  if (!chapter) throw new Error('CHAPTER_NOT_FOUND');

  // Verify that the user is enrolled in the course
  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId: chapter.courseId } },
  });
  if (!enrollment) {
    throw new Error('NOT_ENROLLED: You must be enrolled in the course to take chapter quizzes');
  }

  // Parse and strictly validate quiz definition
  const quiz = chapter.quiz;
  if (!quiz || !Array.isArray(quiz.questions) || quiz.questions.length === 0) {
    throw new Error('INVALID_QUIZ: Chapter quiz has no questions configured');
  }

  const questions = quiz.questions;
  let correctCount = 0;
  const review = questions.map((q, idx) => {
    const key = (q.id !== undefined && q.id !== null) ? q.id : idx;
    const selected = answers ? (answers[key] !== undefined ? answers[key] : answers[idx]) : undefined;
    const isCorrect = isQuestionAnswerCorrect(q, selected);
    if (isCorrect) correctCount++;

    const expectedIdx = q.correctOptionIndex !== undefined
      ? Number(q.correctOptionIndex)
      : (typeof q.correctAnswer === 'number' ? q.correctAnswer : -1);
    const correctAnswerText = typeof q.correctAnswer === 'string'
      ? q.correctAnswer
      : (Array.isArray(q.options) && expectedIdx >= 0 ? q.options[expectedIdx] : null);

    return {
      questionId: key,
      question: q.question || q.prompt || q.title || `Question ${idx + 1}`,
      isCorrect,
      correctOptionIndex: expectedIdx >= 0 ? expectedIdx : undefined,
      correctAnswerText,
      explanation: q.explanation || null,
    };
  });

  const score = Math.round((correctCount / questions.length) * 100);
  const passingScore = Math.max(80, Number(quiz.passingScore) || 80);
  const passed = score >= passingScore;

  // Record attempt & reward atomically inside transaction to prevent TOCTOU double-rewards
  return prisma.$transaction(async (tx) => {
    const priorPassedAttempt = passed
      ? await tx.quizAttempt.findFirst({
          where: {
            userId,
            chapterId,
            passed: true,
            coinsAwarded: { gt: 0 },
          },
        })
      : null;

    const coinsReward = (passed && !priorPassedAttempt) ? 20 : 0;

    const attempt = await tx.quizAttempt.create({
      data: {
        userId,
        chapterId,
        score,
        passed,
        coinsAwarded: coinsReward,
        answers: answers || {},
      },
    });

    if (coinsReward > 0) {
      const wallet = await tx.wallet.upsert({
        where: { userId },
        update: { balance: { increment: coinsReward } },
        create: { userId, balance: 100 + coinsReward },
      });

      await tx.walletTransaction.create({
        data: {
          walletId: wallet.id,
          amount: coinsReward,
          type: 'QUIZ_REWARD',
          description: `Passed Quiz: ${chapter.title}`,
          referenceId: chapterId,
        },
      });
    }

    return { attempt, score, passed, passingScore, coinsAwarded: coinsReward, review };
  });
}

export async function submitFinalAssessment(userId, courseId, answers) {
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: { chapters: true },
  });
  if (!course) throw new Error('COURSE_NOT_FOUND');

  // Verify enrollment and 100% course lesson completion
  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId } },
  });
  if (!enrollment) {
    throw new Error('NOT_ENROLLED: You must be enrolled in the course to take the final assessment');
  }
  if ((enrollment.progressPercent ?? 0) < 100) {
    throw new Error('COURSE_INCOMPLETE: You must complete 100% of lessons before taking the final assessment');
  }

  const assessment = course.finalAssessment;
  if (!assessment || !Array.isArray(assessment.questions) || assessment.questions.length === 0) {
    throw new Error('INVALID_ASSESSMENT: Final assessment has no questions configured');
  }

  const questions = assessment.questions;
  let correctCount = 0;
  questions.forEach((q, idx) => {
    const key = (q.id !== undefined && q.id !== null) ? q.id : idx;
    const selected = answers ? (answers[key] !== undefined ? answers[key] : answers[idx]) : undefined;
    if (isQuestionAnswerCorrect(q, selected)) {
      correctCount++;
    }
  });

  const score = Math.round((correctCount / questions.length) * 100);
  const passingScore = Math.max(80, Number(assessment.passingScore) || 80);
  const passed = score >= passingScore;

  return prisma.$transaction(async (tx) => {
    let cert = null;
    if (passed) {
      // Check if candidate already holds a FINAL_ASSESSMENT certificate for this course
      const existingCert = await tx.certificate.findFirst({
        where: {
          recipientId: userId,
          courseId,
          type: 'FINAL_ASSESSMENT',
        },
      });

      if (existingCert) {
        cert = existingCert;
      } else {
        // Generate high-entropy credential ID (24 hex chars = 96 bits of cryptographic entropy)
        const credentialId = `SKL-ASSESS-${crypto.randomBytes(12).toString('hex').toUpperCase()}`;
        cert = await tx.certificate.create({
          data: {
            recipientId: userId,
            courseId,
            type: 'FINAL_ASSESSMENT',
            credentialId,
          },
        });
      }
    }

    const attempt = await tx.assessmentAttempt.create({
      data: {
        userId,
        courseId,
        score,
        passed,
        certificateIssued: Boolean(cert),
      },
    });

    return { attempt, score, passed, passingScore, certificate: cert };
  });
}

export async function issueCourseCompletionCertificate(userId, courseId) {
  // Verify 100% lesson completion on enrollment
  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId } },
  });
  if (!enrollment || enrollment.progressPercent < 100) {
    throw new Error('COURSE_INCOMPLETE');
  }

  // Prevent duplicate certificate minting
  const existingCert = await prisma.certificate.findFirst({
    where: {
      recipientId: userId,
      courseId,
      type: 'COURSE_COMPLETION',
    },
    include: { course: true },
  });
  if (existingCert) {
    return existingCert;
  }

  // Generate high-entropy credential ID (24 hex chars = 96 bits of cryptographic entropy)
  const credentialId = `SKL-COMPL-${crypto.randomBytes(12).toString('hex').toUpperCase()}`;
  return prisma.certificate.create({
    data: {
      recipientId: userId,
      courseId,
      type: 'COURSE_COMPLETION',
      credentialId,
    },
    include: { course: true },
  });
}

export async function getUserCertificates(userId) {
  return prisma.certificate.findMany({
    where: { recipientId: userId },
    include: {
      course: { select: { title: true, category: true, thumbnail: true } },
    },
    orderBy: { issuedAt: 'desc' },
  });
}

export async function verifyCertificateByCredential(credentialId) {
  const cert = await prisma.certificate.findUnique({
    where: { credentialId },
    include: {
      // Strictly omit recipient.email to protect learner privacy from public scrapers
      recipient: {
        select: {
          profile: {
            select: {
              firstName: true,
              lastName: true,
              avatar: true,
            },
          },
        },
      },
      course: {
        select: {
          title: true,
          category: true,
          level: true,
          instructor: {
            select: {
              profile: {
                select: {
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!cert) return null;

  // Defensive sanitization: Ensure recipient email is never leaked even if mock/underlying model returns it
  if (cert.recipient && cert.recipient.email) {
    const { email, ...safeRecipient } = cert.recipient;
    return { ...cert, recipient: safeRecipient };
  }

  return cert;
}

export async function submitLessonQuickTest(userId, lessonId, answers) {
  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: { chapter: true },
  });
  if (!lesson || !lesson.chapter) throw new Error('LESSON_NOT_FOUND');

  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId: lesson.chapter.courseId } },
  });
  if (!enrollment) {
    throw new Error('NOT_ENROLLED: You must be enrolled in the course to take lesson quick tests');
  }

  const isFreeChapter = lesson.chapter.order <= 5 || lesson.chapter.isFree === true;
  const isUnlocked = enrollment.unlockedChapterIds.includes(lesson.chapterId);
  if (!isFreeChapter && !isUnlocked) {
    throw new Error('CHAPTER_LOCKED_REQUIRES_COINS');
  }

  const blocks = Array.isArray(lesson.content?.blocks) ? lesson.content.blocks : [];
  const quickTestBlock = blocks.find((b) => String(b.type || '').toUpperCase() === 'QUICK_TEST');
  const questions = Array.isArray(quickTestBlock?.questions)
    ? quickTestBlock.questions
    : (Array.isArray(lesson.content?.quickTest?.questions) ? lesson.content.quickTest.questions : []);

  if (questions.length !== 5) {
    throw new Error('INVALID_QUICK_TEST: Lesson quick test must contain exactly 5 questions');
  }

  let correctCount = 0;
  const review = questions.map((q, idx) => {
    const key = (q.id !== undefined && q.id !== null) ? q.id : idx;
    const selected = answers ? (answers[key] !== undefined ? answers[key] : answers[idx]) : undefined;
    const isCorrect = isQuestionAnswerCorrect(q, selected);
    if (isCorrect) correctCount++;

    const expectedIdx = q.correctOptionIndex !== undefined
      ? Number(q.correctOptionIndex)
      : (typeof q.correctAnswer === 'number' ? q.correctAnswer : -1);
    const correctAnswerText = typeof q.correctAnswer === 'string'
      ? q.correctAnswer
      : (Array.isArray(q.options) && expectedIdx >= 0 ? q.options[expectedIdx] : null);

    return {
      questionId: key,
      question: q.question || q.prompt || `Question ${idx + 1}`,
      isCorrect,
      correctOptionIndex: expectedIdx >= 0 ? expectedIdx : undefined,
      correctAnswerText,
      explanation: q.explanation || null,
    };
  });

  const score = Math.round((correctCount / questions.length) * 100);
  const passingScore = 80;
  const passed = score >= passingScore;

  return {
    score,
    passed,
    passingScore,
    correctCount,
    totalQuestions: questions.length,
    review,
  };
}
