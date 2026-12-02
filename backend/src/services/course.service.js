import prisma from '../config/database.js';

export async function listCourses({
  category,
  level,
  status = 'PUBLISHED',
  instructorId,
  search,
  page = 1,
  limit = 10,
  user = null,
}) {
  const where = {};

  // Status authorization:
  // Non-admins and unauthenticated users can ONLY see PUBLISHED or APPROVED courses.
  // Instructors can see their own courses in any status if querying with their own instructorId.
  const isAdmin = user?.role === 'ADMIN';
  const isOwnerInstructor = user?.role === 'INSTRUCTOR' && instructorId && instructorId === user.id;

  if (isAdmin) {
    if (status && status !== 'ALL') where.status = status;
  } else if (isOwnerInstructor) {
    if (status && status !== 'ALL') where.status = status;
    where.instructorId = user.id;
  } else {
    // Public / student / company: strictly PUBLISHED (or APPROVED) courses only.
    // status=ALL or status=DRAFT cannot expose unpublished courses to non-admins.
    if (status === 'APPROVED') {
      where.status = 'APPROVED';
    } else {
      where.status = { in: ['PUBLISHED', 'APPROVED'] };
    }
  }

  if (instructorId && !where.instructorId) where.instructorId = instructorId;
  if (category) where.category = category;
  if (level) where.level = level;
  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ];
  }

  // Cap limit between 1 and 100 to prevent denial of service
  const boundedLimit = Math.max(1, Math.min(Number(limit) || 10, 100));
  const boundedPage = Math.max(1, Number(page) || 1);

  const [total, courses] = await Promise.all([
    prisma.course.count({ where }),
    prisma.course.findMany({
      where,
      skip: (boundedPage - 1) * boundedLimit,
      take: boundedLimit,
      orderBy: { createdAt: 'desc' },
      include: {
        instructor: {
          select: {
            id: true,
            // Strictly omit email to protect instructor privacy in public responses
            profile: { select: { firstName: true, lastName: true, avatar: true } },
          },
        },
        _count: { select: { chapters: true, enrollments: true } },
        ...(isOwnerInstructor || isAdmin
          ? {
              chapters: {
                select: {
                  _count: { select: { lessons: true } },
                },
              },
            }
          : {}),
      },
    }),
  ]);

  const sanitizedCourses = courses.map((course) => {
    if (course.instructor && course.instructor.email) {
      delete course.instructor.email;
    }
    if (Array.isArray(course.chapters)) {
      const totalLessons = course.chapters.reduce((sum, ch) => sum + (ch._count?.lessons || 0), 0);
      course._count = { ...(course._count || {}), lessons: totalLessons };
      delete course.chapters;
    }
    return course;
  });

  return { courses: sanitizedCourses, total, page: boundedPage, limit: boundedLimit, totalPages: Math.ceil(total / boundedLimit) };
}

export async function getCourseById(courseId, { user = null, includeContent = false } = {}) {
  // Support legacy boolean invocation if passed directly
  if (typeof user === 'boolean') {
    includeContent = user;
    user = null;
  }

  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: {
      instructor: {
        select: {
          id: true,
          email: true,
          profile: true,
        },
      },
      chapters: {
        orderBy: { order: 'asc' },
        include: {
          lessons: {
            orderBy: { order: 'asc' },
          },
        },
      },
    },
  });

  if (!course) return null;

  const isAdmin = user?.role === 'ADMIN';
  const isOwner = user?.role === 'INSTRUCTOR' && course.instructorId === user.id;
  const isPrivileged = isAdmin || isOwner;

  // 1. Unpublished courses (DRAFT, PENDING_REVIEW, REJECTED) are strictly restricted to Admin & Owner
  const isAvailablePublicly = course.status === 'PUBLISHED' || course.status === 'APPROVED';
  if (!isAvailablePublicly && !isPrivileged) {
    return null;
  }

  // 2. Strip instructor email for non-privileged users
  if (!isPrivileged && course.instructor) {
    delete course.instructor.email;
  }

  // 3. Check enrollment if student is requesting content
  let enrollment = null;
  if (user && user.role === 'STUDENT' && includeContent) {
    enrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: user.id, courseId } },
    });
  }

  // 4. Sanitize chapters, lessons, and quizzes
  const sanitizedChapters = (course.chapters || []).map((chapter) => {
    // Freemium rules: Chapters 0-5 are free; Chapter 6+ requires coins / unlock
    const isFreeChapter = chapter.order <= 5;
    const isUnlocked = isPrivileged || Boolean(enrollment && enrollment.unlockedChapterIds?.includes(chapter.id));
    const canAccessContent = isPrivileged || (isFreeChapter && enrollment) || isUnlocked;

    // Sanitize chapter quiz: Strip answer keys (correctAnswer, correctOptionIndex) and explanation for non-privileged users
    let sanitizedQuiz = chapter.quiz;
    if (sanitizedQuiz && typeof sanitizedQuiz === 'object' && !isPrivileged) {
      const questions = Array.isArray(sanitizedQuiz.questions)
        ? sanitizedQuiz.questions.map((q) => {
            const { correctAnswer, correctOptionIndex, explanation, ...safeQ } = q;
            return safeQ;
          })
        : [];
      sanitizedQuiz = {
        ...sanitizedQuiz,
        questions,
      };
    }

    // Process lessons
    const sanitizedLessons = (chapter.lessons || []).map((lesson) => {
      if (includeContent && canAccessContent) {
        if (!isPrivileged && lesson.content && Array.isArray(lesson.content.blocks)) {
          const safeBlocks = lesson.content.blocks.map((b) => {
            if (String(b.type || '').toUpperCase() === 'QUICK_TEST' && Array.isArray(b.questions)) {
              return {
                ...b,
                questions: b.questions.map(({ correctAnswer: _ca, correctOptionIndex: _coi, explanation: _exp, ...safeQ }) => safeQ),
              };
            }
            return b;
          });
          return { ...lesson, content: { ...lesson.content, blocks: safeBlocks } };
        }
        return lesson;
      }
      // If content not requested or access denied, strip content payload
      const { content, ...metaLesson } = lesson;
      return metaLesson;
    });

    return {
      ...chapter,
      quiz: sanitizedQuiz,
      lessons: sanitizedLessons,
      isLocked: !isFreeChapter && !isUnlocked,
    };
  });

  // 5. Sanitize finalAssessment: Strip answer keys (correctAnswer, correctOptionIndex) and explanation for non-privileged users
  let sanitizedFinalAssessment = course.finalAssessment;
  if (sanitizedFinalAssessment && typeof sanitizedFinalAssessment === 'object' && !isPrivileged) {
    const questions = Array.isArray(sanitizedFinalAssessment.questions)
      ? sanitizedFinalAssessment.questions.map((q) => {
          const { correctAnswer, correctOptionIndex, explanation, ...safeQ } = q;
          return safeQ;
        })
      : [];
    sanitizedFinalAssessment = {
      ...sanitizedFinalAssessment,
      questions,
    };
  }

  return {
    ...course,
    finalAssessment: sanitizedFinalAssessment,
    chapters: sanitizedChapters,
  };
}

export async function createCourse(instructorId, data) {
  return prisma.course.create({
    data: {
      ...data,
      instructorId,
      status: 'DRAFT',
    },
  });
}

export async function updateCourse(courseId, instructorId, data, isAdmin = false) {
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) return null;
  if (!isAdmin && course.instructorId !== instructorId) {
    throw new Error('FORBIDDEN_NOT_OWNER');
  }

  const updatePayload = { ...data };
  // If an instructor modifies an approved/published course, reset status to PENDING_REVIEW
  if (!isAdmin && (course.status === 'APPROVED' || course.status === 'PUBLISHED')) {
    updatePayload.status = 'PENDING_REVIEW';
    updatePayload.reviewNote = 'Course modified by instructor; awaiting re-review.';
  }

  return prisma.course.update({
    where: { id: courseId },
    data: updatePayload,
  });
}

export async function addChapter(courseId, instructorId, chapterData) {
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) return null;
  if (course.instructorId !== instructorId) throw new Error('FORBIDDEN_NOT_OWNER');

  // Enforce Freemium Product Rule: Chapters 0-5 are free; > 5 require Coins
  const isFree = chapterData.order <= 5 ? true : Boolean(chapterData.isFree === false ? false : chapterData.order <= 5);
  const coinsCost = isFree ? 0 : (chapterData.coinsCost > 0 ? chapterData.coinsCost : 50);

  const chapter = await prisma.chapter.create({
    data: {
      courseId,
      title: chapterData.title,
      order: chapterData.order,
      isFree,
      coinsCost,
    },
  });

  // Revert course status to PENDING_REVIEW if previously approved/published
  if (course.status === 'APPROVED' || course.status === 'PUBLISHED') {
    await prisma.course.update({
      where: { id: courseId },
      data: {
        status: 'PENDING_REVIEW',
        reviewNote: 'New chapter added by instructor; awaiting re-review.',
      },
    });
  }

  return chapter;
}

function validateQuickTestContent(content) {
  const blocks = Array.isArray(content?.blocks) ? content.blocks : [];
  for (const b of blocks) {
    if (String(b.type || '').toUpperCase() === 'QUICK_TEST') {
      if (!Array.isArray(b.questions) || b.questions.length !== 5) {
        const err = new Error('INVALID_QUICK_TEST: Quick Test block must contain exactly 5 questions');
        err.statusCode = 400;
        err.code = 'INVALID_QUICK_TEST';
        throw err;
      }
    }
  }
}

export async function addLesson(chapterId, instructorId, lessonData) {
  validateQuickTestContent(lessonData.content);
  const chapter = await prisma.chapter.findUnique({
    where: { id: chapterId },
    include: { course: true },
  });
  if (!chapter) return null;
  if (chapter.course.instructorId !== instructorId) throw new Error('FORBIDDEN_NOT_OWNER');

  const lesson = await prisma.lesson.create({
    data: {
      chapterId,
      title: lessonData.title,
      order: lessonData.order,
      duration: lessonData.duration || 10,
      content: lessonData.content || {},
    },
  });

  if (chapter.course.status === 'APPROVED' || chapter.course.status === 'PUBLISHED') {
    await prisma.course.update({
      where: { id: chapter.course.id },
      data: {
        status: 'PENDING_REVIEW',
        reviewNote: 'New lesson added by instructor; awaiting re-review.',
      },
    });
  }

  return lesson;
}

export async function deleteCourse(courseId, instructorId, isAdmin = false) {
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) return null;
  if (!isAdmin && course.instructorId !== instructorId) {
    throw new Error('FORBIDDEN_NOT_OWNER');
  }

  return prisma.course.delete({
    where: { id: courseId },
  });
}

export async function updateChapter(chapterId, instructorId, chapterData, isAdmin = false) {
  const chapter = await prisma.chapter.findUnique({
    where: { id: chapterId },
    include: { course: true },
  });
  if (!chapter) return null;
  if (!isAdmin && chapter.course.instructorId !== instructorId) {
    throw new Error('FORBIDDEN_NOT_OWNER');
  }

  const dataToUpdate = { ...chapterData };
  if (dataToUpdate.order !== undefined) {
    const isFree = dataToUpdate.order <= 5 ? true : Boolean(dataToUpdate.isFree === false ? false : dataToUpdate.order <= 5);
    dataToUpdate.isFree = isFree;
    if (isFree) dataToUpdate.coinsCost = 0;
  }

  const updatedChapter = await prisma.chapter.update({
    where: { id: chapterId },
    data: dataToUpdate,
  });

  if (!isAdmin && (chapter.course.status === 'APPROVED' || chapter.course.status === 'PUBLISHED')) {
    await prisma.course.update({
      where: { id: chapter.course.id },
      data: {
        status: 'PENDING_REVIEW',
        reviewNote: 'Chapter modified by instructor; awaiting re-review.',
      },
    });
  }

  return updatedChapter;
}

export async function updateLesson(lessonId, instructorId, lessonData, isAdmin = false) {
  if (lessonData.content) {
    validateQuickTestContent(lessonData.content);
  }
  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: { chapter: { include: { course: true } } },
  });
  if (!lesson || !lesson.chapter || !lesson.chapter.course) return null;
  if (!isAdmin && lesson.chapter.course.instructorId !== instructorId) {
    throw new Error('FORBIDDEN_NOT_OWNER');
  }

  const updatedLesson = await prisma.lesson.update({
    where: { id: lessonId },
    data: lessonData,
  });

  if (!isAdmin && (lesson.chapter.course.status === 'APPROVED' || lesson.chapter.course.status === 'PUBLISHED')) {
    await prisma.course.update({
      where: { id: lesson.chapter.course.id },
      data: {
        status: 'PENDING_REVIEW',
        reviewNote: 'Lesson modified by instructor; awaiting re-review.',
      },
    });
  }

  return updatedLesson;
}

export async function submitForReview(courseId, instructorId) {
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: { chapters: { include: { lessons: true } } },
  });
  if (!course) return null;
  if (course.instructorId !== instructorId) throw new Error('FORBIDDEN_NOT_OWNER');

  if (course.chapters.length === 0) {
    throw new Error('CANNOT_SUBMIT_EMPTY_COURSE: Course must contain at least one chapter');
  }

  return prisma.course.update({
    where: { id: courseId },
    data: { status: 'PENDING_REVIEW' },
  });
}

export async function reviewCourseDecision(courseId, { status, reviewNote }) {
  return prisma.course.update({
    where: { id: courseId },
    data: {
      status, // APPROVED or REJECTED
      reviewNote,
    },
  });
}

/**
 * Instructor-scoped dashboard metrics across courses owned by instructorId.
 */
export async function getInstructorDashboardSummary(instructorId) {
  const courses = await prisma.course.findMany({
    where: { instructorId },
    orderBy: { updatedAt: 'desc' },
    include: {
      chapters: {
        select: {
          id: true,
          _count: { select: { lessons: true } },
        },
      },
      _count: { select: { enrollments: true, chapters: true } },
    },
  });

  const courseIds = courses.map((c) => c.id);
  const statusCounts = {
    PUBLISHED: 0,
    PENDING_REVIEW: 0,
    APPROVED: 0,
    DRAFT: 0,
    REJECTED: 0,
    ARCHIVED: 0,
  };
  for (const c of courses) {
    statusCounts[c.status] = (statusCounts[c.status] || 0) + 1;
  }

  let totalEnrollments = 0;
  let uniqueStudentsCount = 0;
  let avgProgressPercent = 0;
  let completionRate = 0;
  let quizAverage = 0;
  let recentStudents = [];
  const perCourseStats = new Map();

  if (courseIds.length > 0) {
    const [enrollments, quizAttempts] = await Promise.all([
      prisma.enrollment.findMany({
        where: { courseId: { in: courseIds } },
        orderBy: { updatedAt: 'desc' },
        include: {
          user: { select: { id: true, email: true, profile: true } },
          course: { select: { id: true, title: true } },
        },
      }),
      prisma.quizAttempt.findMany({
        where: { chapter: { courseId: { in: courseIds } } },
        select: { userId: true, score: true },
      }),
    ]);

    totalEnrollments = enrollments.length;
    const uniqueStudentIds = new Set(enrollments.map((e) => e.userId));
    uniqueStudentsCount = uniqueStudentIds.size;

    const completedCount = enrollments.filter((e) => e.isCompleted || e.progressPercent >= 100).length;
    const progressSum = enrollments.reduce((sum, e) => sum + (Number(e.progressPercent) || 0), 0);
    avgProgressPercent = totalEnrollments > 0 ? Math.round(progressSum / totalEnrollments) : 0;
    completionRate = totalEnrollments > 0 ? Math.round((completedCount / totalEnrollments) * 100) : 0;

    if (quizAttempts.length > 0) {
      const qSum = quizAttempts.reduce((sum, a) => sum + (Number(a.score) || 0), 0);
      quizAverage = Math.round(qSum / quizAttempts.length);
    }

    for (const e of enrollments) {
      const stat = perCourseStats.get(e.courseId) || { count: 0, completed: 0, progressSum: 0 };
      stat.count += 1;
      if (e.isCompleted || e.progressPercent >= 100) stat.completed += 1;
      stat.progressSum += Number(e.progressPercent) || 0;
      perCourseStats.set(e.courseId, stat);
    }

    recentStudents = enrollments.slice(0, 6).map((e) => {
      const p = e.user?.profile;
      const fullName = p ? `${p.firstName || ''} ${p.lastName || ''}`.trim() : '';
      return {
        id: e.userId,
        enrollmentId: e.id,
        name: fullName || e.user?.email || 'Student',
        email: e.user?.email || '',
        avatar: p?.avatar || null,
        courseId: e.courseId,
        courseTitle: e.course?.title || '',
        progressPercent: Math.round(Number(e.progressPercent) || 0),
        isCompleted: Boolean(e.isCompleted),
        updatedAt: e.updatedAt,
      };
    });
  }

  const enrichedCourses = courses.map((c) => {
    const totalChapters = c.chapters?.length || c._count?.chapters || 0;
    const totalLessons = (c.chapters || []).reduce((sum, ch) => sum + (ch._count?.lessons || 0), 0);
    const cStat = perCourseStats.get(c.id);
    const cCompletion = cStat && cStat.count > 0 ? Math.round((cStat.completed / cStat.count) * 100) : 0;
    return {
      id: c.id,
      title: c.title,
      level: c.level,
      category: c.category,
      status: c.status,
      totalChapters,
      totalLessons,
      enrolledStudents: c._count?.enrollments || 0,
      completionRate: cCompletion,
      updatedAt: c.updatedAt,
    };
  });

  return {
    stats: {
      totalCourses: courses.length,
      activeCourses: statusCounts.PUBLISHED,
      totalEnrollments,
      uniqueStudents: uniqueStudentsCount,
      avgProgressPercent,
      completionRate,
      quizAverage,
      statusCounts,
    },
    courses: enrichedCourses,
    recentStudents,
  };
}

/**
 * Instructor-scoped paginated enrolled students list across courses owned by instructorId.
 */
export async function getInstructorEnrolledStudents(
  instructorId,
  { page = 1, limit = 18, search = '', courseId = '' } = {}
) {
  const courseWhere = { instructorId };
  if (courseId) courseWhere.id = courseId;

  const ownedCourses = await prisma.course.findMany({
    where: courseWhere,
    select: {
      id: true,
      title: true,
      chapters: {
        select: {
          id: true,
          _count: { select: { lessons: true } },
        },
      },
    },
  });

  if (ownedCourses.length === 0) {
    return { students: [], total: 0, page: 1, limit: 18, totalPages: 0 };
  }

  const courseMap = new Map(
    ownedCourses.map((c) => [
      c.id,
      {
        title: c.title,
        totalLessons: (c.chapters || []).reduce((sum, ch) => sum + (ch._count?.lessons || 0), 0),
        chapterIds: (c.chapters || []).map((ch) => ch.id),
      },
    ])
  );
  const ownedCourseIds = ownedCourses.map((c) => c.id);

  const where = { courseId: { in: ownedCourseIds } };
  if (search) {
    where.user = {
      OR: [
        { email: { contains: search, mode: 'insensitive' } },
        { profile: { firstName: { contains: search, mode: 'insensitive' } } },
        { profile: { lastName: { contains: search, mode: 'insensitive' } } },
      ],
    };
  }

  const boundedLimit = Math.max(1, Math.min(Number(limit) || 18, 100));
  const boundedPage = Math.max(1, Number(page) || 1);

  const [total, enrollments] = await Promise.all([
    prisma.enrollment.count({ where }),
    prisma.enrollment.findMany({
      where,
      skip: (boundedPage - 1) * boundedLimit,
      take: boundedLimit,
      orderBy: { updatedAt: 'desc' },
      include: {
        user: { select: { id: true, email: true, profile: true } },
      },
    }),
  ]);

  const studentIds = Array.from(new Set(enrollments.map((e) => e.userId)));
  const allChapterIds = Array.from(new Set(ownedCourses.flatMap((c) => c.chapters.map((ch) => ch.id))));
  const quizAttempts =
    studentIds.length > 0 && allChapterIds.length > 0
      ? await prisma.quizAttempt.findMany({
          where: { userId: { in: studentIds }, chapterId: { in: allChapterIds } },
          select: { userId: true, chapterId: true, score: true },
        })
      : [];

  const quizAvgByStudent = new Map();
  const scoresByStudent = new Map();
  for (const qa of quizAttempts) {
    const arr = scoresByStudent.get(qa.userId) || [];
    arr.push(Number(qa.score) || 0);
    scoresByStudent.set(qa.userId, arr);
  }
  for (const [sid, arr] of scoresByStudent.entries()) {
    quizAvgByStudent.set(sid, Math.round(arr.reduce((a, b) => a + b, 0) / arr.length));
  }

  const students = enrollments.map((e) => {
    const p = e.user?.profile;
    const fullName = p ? `${p.firstName || ''} ${p.lastName || ''}`.trim() : '';
    const cMeta = courseMap.get(e.courseId);
    return {
      enrollmentId: e.id,
      id: e.userId,
      name: fullName || e.user?.email || 'Student',
      email: e.user?.email || '',
      avatar: p?.avatar || null,
      courseId: e.courseId,
      courseTitle: cMeta?.title || '',
      progressPercent: Math.round(Number(e.progressPercent) || 0),
      completedLessonsCount: e.completedLessonIds?.length || 0,
      totalLessonsCount: cMeta?.totalLessons || 0,
      isCompleted: Boolean(e.isCompleted),
      quizScoreAvg: quizAvgByStudent.has(e.userId) ? `${quizAvgByStudent.get(e.userId)}%` : 'N/A',
      updatedAt: e.updatedAt,
    };
  });

  return {
    students,
    total,
    page: boundedPage,
    limit: boundedLimit,
    totalPages: Math.ceil(total / boundedLimit),
  };
}

/**
 * Instructor-scoped single student audit across only courses owned by instructorId.
 */
export async function getInstructorStudentDetails(instructorId, studentId) {
  const enrollments = await prisma.enrollment.findMany({
    where: {
      userId: studentId,
      course: { instructorId },
    },
    orderBy: { updatedAt: 'desc' },
    include: {
      user: { select: { id: true, email: true, profile: true } },
      course: {
        select: {
          id: true,
          title: true,
          category: true,
          level: true,
          chapters: {
            select: {
              id: true,
              _count: { select: { lessons: true } },
            },
          },
        },
      },
    },
  });

  if (enrollments.length === 0) return null;

  const studentUser = enrollments[0].user;
  const p = studentUser?.profile;
  const fullName = p ? `${p.firstName || ''} ${p.lastName || ''}`.trim() : '';

  const ownedChapterIds = enrollments.flatMap((e) => (e.course?.chapters || []).map((ch) => ch.id));
  const quizAttempts =
    ownedChapterIds.length > 0
      ? await prisma.quizAttempt.findMany({
          where: { userId: studentId, chapterId: { in: ownedChapterIds } },
          select: { chapterId: true, score: true, passed: true, createdAt: true },
        })
      : [];

  const quizScoreAvg =
    quizAttempts.length > 0
      ? `${Math.round(quizAttempts.reduce((a, q) => a + (Number(q.score) || 0), 0) / quizAttempts.length)}%`
      : 'N/A';

  const courses = enrollments.map((e) => {
    const totalLessons = (e.course?.chapters || []).reduce((sum, ch) => sum + (ch._count?.lessons || 0), 0);
    return {
      enrollmentId: e.id,
      courseId: e.courseId,
      title: e.course?.title || '',
      category: e.course?.category || '',
      level: e.course?.level || '',
      progressPercent: Math.round(Number(e.progressPercent) || 0),
      completedLessonsCount: e.completedLessonIds?.length || 0,
      totalLessonsCount: totalLessons,
      isCompleted: Boolean(e.isCompleted),
      updatedAt: e.updatedAt,
    };
  });

  return {
    id: studentUser.id,
    name: fullName || studentUser.email,
    email: studentUser.email,
    avatar: p?.avatar || null,
    university: p?.university || null,
    major: p?.major || null,
    quizScoreAvg,
    totalEnrollments: courses.length,
    courses,
  };
}
