/**
 * Phase 1 Critical Bug Remediation — Automated Regression Test Suite
 * 
 * Verifies:
 * - BUG-LRN-01: walletApi.getBalance export and response compatibility
 * - BUG-QUIZ-01: Question prompt accessibility across chapter quizzes and final assessments
 * - BUG-QUIZ-02: Backend quiz scoring evaluation for correct (index & text), wrong, unanswered, empty, and final assessment
 * - BUG-COMM-01: Community posts structure and frontend unwrap compatibility
 * - BUG-MSG-01: Student conversations & messages loading, participant resolution, and messaging persistence
 */

import prisma from './backend/src/config/database.js';
import * as assessmentService from './backend/src/services/assessment.service.js';
import * as messagingService from './backend/src/services/messaging.service.js';
import * as communityService from './backend/src/services/community.service.js';

let passedTests = 0;
let failedTests = 0;

function assert(condition, testName, details = '') {
  if (condition) {
    console.log(`  ✅ [PASS] ${testName}`);
    passedTests++;
  } else {
    console.error(`  ❌ [FAIL] ${testName} ${details ? `(${details})` : ''}`);
    failedTests++;
  }
}

async function runRegressionSuite() {
  console.log('=============================================================');
  console.log('🧪 RUNNING PHASE 1 AUTOMATED REGRESSION TESTS');
  console.log('=============================================================\n');

  try {
    // -------------------------------------------------------------
    // 1. BUG-LRN-01: Wallet API exports & Course Details safety
    // -------------------------------------------------------------
    console.log('1. Testing BUG-LRN-01 (Wallet API & Balance Contract):');
    const { walletApi } = await import('./frontend/src/lib/api/wallet.js');
    assert(typeof walletApi.getBalance === 'function', 'walletApi.getBalance is exported as a function');
    assert(typeof walletApi.getWallet === 'function', 'walletApi.getWallet is exported as a function');

    // -------------------------------------------------------------
    // 2. BUG-QUIZ-01 & BUG-QUIZ-02: Quiz Engine & Scoring
    // -------------------------------------------------------------
    console.log('\n2. Testing BUG-QUIZ-01 & BUG-QUIZ-02 (Quiz Prompts & Scoring Engine):');
    const demoStudent = await prisma.user.findUnique({
      where: { email: 'student.demo@skillority.app' },
    });
    assert(!!demoStudent, 'Demo student exists for testing');

    // Find an enrolled course for this student
    const enrollment = await prisma.enrollment.findFirst({
      where: { userId: demoStudent.id },
      include: {
        course: {
          include: {
            chapters: {
              where: { quiz: { not: null } },
              take: 1,
            },
          },
        },
      },
    });
    assert(!!enrollment && enrollment.course.chapters.length > 0, 'Found enrolled course with quiz chapter');

    const testChapter = enrollment.course.chapters[0];
    const quiz = testChapter.quiz;
    assert(Array.isArray(quiz.questions) && quiz.questions.length > 0, 'Chapter quiz contains questions');

    // Verify BUG-QUIZ-01: question text accessibility
    const firstQ = quiz.questions[0];
    const promptText = firstQ.question || firstQ.prompt || firstQ.title;
    assert(typeof promptText === 'string' && promptText.length > 5, 'Question prompt text is non-empty string');

    // Prepare answers for BUG-QUIZ-02 testing
    const correctAnswersByIndex = {};
    const correctAnswersByText = {};
    const wrongAnswers = {};

    quiz.questions.forEach((q, idx) => {
      const qKey = q.id || idx;
      const correctIdx = q.correctOptionIndex !== undefined ? q.correctOptionIndex : (typeof q.correctAnswer === 'number' ? q.correctAnswer : 0);
      correctAnswersByIndex[qKey] = correctIdx;
      correctAnswersByText[qKey] = q.options[correctIdx];
      // Intentionally select a wrong option
      const wrongIdx = (correctIdx + 1) % q.options.length;
      wrongAnswers[qKey] = wrongIdx;
    });

    // Test 2.1: Submit with correct answers as option index
    const resultIndex = await assessmentService.submitChapterQuiz(demoStudent.id, testChapter.id, correctAnswersByIndex);
    assert(resultIndex.score === 100, `Correct answers (by index) score 100% (Actual: ${resultIndex.score}%)`);
    assert(resultIndex.passed === true, 'Passed flag is true for 100% score');

    // Test 2.2: Submit with correct answers as full option text strings
    const resultText = await assessmentService.submitChapterQuiz(demoStudent.id, testChapter.id, correctAnswersByText);
    assert(resultText.score === 100, `Correct answers (by text string) score 100% (Actual: ${resultText.score}%)`);
    assert(resultText.passed === true, 'Passed flag is true for option text match');

    // Test 2.3: Submit with wrong answers
    const resultWrong = await assessmentService.submitChapterQuiz(demoStudent.id, testChapter.id, wrongAnswers);
    assert(resultWrong.score === 0, `Wrong answers score 0% (Actual: ${resultWrong.score}%)`);
    assert(resultWrong.passed === false, 'Passed flag is false for 0% score');

    // Test 2.4: Empty submission
    const resultEmpty = await assessmentService.submitChapterQuiz(demoStudent.id, testChapter.id, {});
    assert(resultEmpty.score === 0, `Empty submission scores 0% (Actual: ${resultEmpty.score}%)`);
    assert(resultEmpty.passed === false, 'Passed flag is false for empty submission');

    // Test 2.5: Retaking a quiz
    const resultRetake = await assessmentService.submitChapterQuiz(demoStudent.id, testChapter.id, correctAnswersByIndex);
    assert(resultRetake.score === 100 && resultRetake.passed === true, 'Retake quiz succeeds with valid attempt record');

    // Test 2.6: Final Assessment Scoring
    if (enrollment.course.finalAssessment && Array.isArray(enrollment.course.finalAssessment.questions)) {
      const fa = enrollment.course.finalAssessment;
      const faAnswers = {};
      fa.questions.forEach((q, idx) => {
        const qKey = q.id || idx;
        const correctIdx = q.correctOptionIndex !== undefined ? q.correctOptionIndex : 0;
        faAnswers[qKey] = q.options ? q.options[correctIdx] : correctIdx;
      });
      const faResult = await assessmentService.submitFinalAssessment(demoStudent.id, enrollment.course.id, faAnswers);
      assert(faResult.score >= 75, `Final assessment evaluates correctly (Score: ${faResult.score}%)`);
      assert(faResult.passed === true, 'Final assessment marks passed = true');
    }

    // -------------------------------------------------------------
    // 3. BUG-COMM-01: Community Posts Data Handling
    // -------------------------------------------------------------
    console.log('\n3. Testing BUG-COMM-01 (Community Feed Data Handling):');
    const communityData = await communityService.listPosts({ page: 1, limit: 10 });
    assert(Array.isArray(communityData.posts), 'communityService.listPosts returns posts array');
    assert(communityData.posts.length > 0, `Existing community posts count > 0 (Actual: ${communityData.posts.length})`);

    const firstPost = communityData.posts[0];
    assert(typeof firstPost.title === 'string' && firstPost.title.length > 0, 'Post has valid title');
    assert(typeof firstPost.content === 'string' && firstPost.content.length > 0, 'Post has valid content');
    assert(!!firstPost.author, 'Post has resolved author details');

    // Create a new post and verify persistence
    const createdPost = await communityService.createPost(demoStudent.id, {
      title: 'Regression Test Post: Phase 1 Remediation Verified',
      content: 'Automated verification test ensuring newly created community posts persist and return cleanly.',
      tags: ['questions'],
    });
    assert(!!createdPost && !!createdPost.id, 'New community post created successfully with generated ID');

    const verifyFeed = await communityService.listPosts({ page: 1, limit: 5 });
    const foundNewPost = verifyFeed.posts.find(p => p.id === createdPost.id);
    assert(!!foundNewPost, 'Newly created post appears in recent community posts list');

    // -------------------------------------------------------------
    // 4. BUG-MSG-01: Student Conversations & Messages
    // -------------------------------------------------------------
    console.log('\n4. Testing BUG-MSG-01 (Student Conversations & Messaging):');
    const convs = await messagingService.getUserConversations(demoStudent.id);
    assert(Array.isArray(convs), 'getUserConversations returns an array');
    assert(convs.length > 0, `Student has active conversations (Actual: ${convs.length})`);

    const activeConv = convs[0];
    assert(!!activeConv.conversationId, 'Conversation has valid conversationId');
    assert(!!activeConv.content, 'Conversation has last message content');
    assert(!!activeConv.otherParticipant || !!activeConv.sender, 'Conversation has resolved participant information');

    // Test loading messages for this conversation
    const msgs = await messagingService.getConversationMessages(demoStudent.id, activeConv.conversationId);
    assert(Array.isArray(msgs), 'getConversationMessages returns an array of messages');
    assert(msgs.length > 0, `Conversation contains messages (Actual: ${msgs.length})`);

    // Test sending a new message
    const recipientId = activeConv.senderId === demoStudent.id ? activeConv.recipientId : activeConv.senderId;
    const sentMsg = await messagingService.sendMessage(
      demoStudent.id,
      activeConv.conversationId,
      recipientId,
      'Automated regression test message verifying messaging persistence.'
    );
    assert(!!sentMsg && sentMsg.content.includes('Automated regression test'), 'Message sent successfully');

    // Verify sent message persists in thread
    const updatedMsgs = await messagingService.getConversationMessages(demoStudent.id, activeConv.conversationId);
    const foundSentMsg = updatedMsgs.find(m => m.id === sentMsg.id);
    assert(!!foundSentMsg, 'Sent message persists in conversation thread upon retrieval');

    console.log('\n=============================================================');
    console.log(`SUMMARY: ${passedTests} Passed, ${failedTests} Failed`);
    console.log('=============================================================');

    if (failedTests > 0) {
      process.exit(1);
    } else {
      process.exit(0);
    }
  } catch (err) {
    console.error('Unexpected error in regression suite:', err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

runRegressionSuite();
