/**
 * Comprehensive Skillority Database Integrity & Seeding Verification Script
 *
 * Usage:
 *   pnpm --filter backend test:db
 */

import { PrismaClient } from '@prisma/client';
import { comparePassword } from '../src/utils/security.js';

const prisma = new PrismaClient();
const DEMO_PASSWORD = process.env.SEED_DEMO_PASSWORD || 'DevTestPass2026!';

function isSeededEmail(email) {
  const lower = String(email || '').toLowerCase();
  return lower.endsWith('@skillority.app') || lower.endsWith('@skillority.tn');
}

async function runValidation() {
  const start = Date.now();
  const failures = [];
  const warnings = [];

  const check = (name, ok, detail = '') => {
    const badge = ok ? 'PASS' : 'FAIL';
    console.log(`[${badge}] ${name}${detail ? ` — ${detail}` : ''}`);
    if (!ok) failures.push(`${name}: ${detail}`);
  };

  console.log('===================================================================');
  console.log('Skillority Database Integrity & Populate Validation');
  console.log('===================================================================');

  // 1. Exact record counts per model
  const [
    users,
    profiles,
    courses,
    chapters,
    lessons,
    enrollments,
    quizAttempts,
    assessmentAttempts,
    certificates,
    wallets,
    walletTransactions,
    careerPaths,
    studentCareerGoals,
    opportunities,
    applications,
    interviews,
    offers,
    applicationTimeline,
    communityPosts,
    comments,
    messages,
    notifications,
    adminInvitations,
    refreshTokens,
    passwordResetTokens,
  ] = await Promise.all([
    prisma.user.findMany({ select: { id: true, email: true, role: true, passwordHash: true, isVerified: true, isActive: true } }),
    prisma.profile.findMany({ select: { id: true, userId: true, bio: true, learningGoals: true } }),
    prisma.course.findMany({ select: { id: true, instructorId: true, title: true, status: true, finalAssessment: true } }),
    prisma.chapter.findMany({ select: { id: true, courseId: true, order: true, isFree: true, coinsCost: true, quiz: true } }),
    prisma.lesson.findMany({ select: { id: true, chapterId: true, content: true } }),
    prisma.enrollment.findMany({ select: { id: true, userId: true, courseId: true, unlockedChapterIds: true, progressPercent: true, isCompleted: true } }),
    prisma.quizAttempt.findMany({ select: { id: true, userId: true, chapterId: true, passed: true } }),
    prisma.assessmentAttempt.findMany({ select: { id: true, userId: true, courseId: true, passed: true } }),
    prisma.certificate.findMany({ select: { id: true, recipientId: true, courseId: true, type: true, credentialId: true } }),
    prisma.wallet.findMany({ select: { id: true, userId: true, balance: true } }),
    prisma.walletTransaction.findMany({ select: { id: true, walletId: true, amount: true, type: true } }),
    prisma.careerPath.findMany({ select: { id: true, slug: true, recommendedCourseIds: true } }),
    prisma.studentCareerGoal.findMany({ select: { id: true, studentId: true, careerPathId: true } }),
    prisma.opportunity.findMany({ select: { id: true, companyId: true, status: true, type: true } }),
    prisma.application.findMany({ select: { id: true, opportunityId: true, studentId: true, status: true } }),
    prisma.interview.findMany({ select: { id: true, applicationId: true, opportunityId: true, studentId: true, companyId: true, status: true } }),
    prisma.offer.findMany({ select: { id: true, applicationId: true, opportunityId: true, studentId: true, companyId: true, status: true } }),
    prisma.applicationTimeline.findMany({ select: { id: true, applicationId: true, toStatus: true } }),
    prisma.communityPost.findMany({ select: { id: true, authorId: true } }),
    prisma.comment.findMany({ select: { id: true, postId: true, authorId: true } }),
    prisma.message.findMany({ select: { id: true, conversationId: true, senderId: true, recipientId: true, content: true } }),
    prisma.notification.findMany({ select: { id: true, userId: true, isRead: true, type: true } }),
    prisma.adminInvitation.count(),
    prisma.refreshToken.count(),
    prisma.passwordResetToken.count(),
  ]);

  const counts = {
    user: users.length,
    profile: profiles.length,
    course: courses.length,
    chapter: chapters.length,
    lesson: lessons.length,
    enrollment: enrollments.length,
    quizAttempt: quizAttempts.length,
    assessmentAttempt: assessmentAttempts.length,
    certificate: certificates.length,
    wallet: wallets.length,
    walletTransaction: walletTransactions.length,
    careerPath: careerPaths.length,
    studentCareerGoal: studentCareerGoals.length,
    opportunity: opportunities.length,
    application: applications.length,
    interview: interviews.length,
    offer: offers.length,
    applicationTimeline: applicationTimeline.length,
    communityPost: communityPosts.length,
    comment: comments.length,
    message: messages.length,
    notification: notifications.length,
    adminInvitation: adminInvitations,
    refreshToken: refreshTokens,
    passwordResetToken: passwordResetTokens,
  };
  console.log('\n--- Collection Record Counts ---');
  console.table(counts);

  // 2. Role & Volume Targets
  const usersByRole = { STUDENT: 0, INSTRUCTOR: 0, COMPANY: 0, ADMIN: 0 };
  const emailLowerSet = new Set();
  let duplicateEmails = 0;
  for (const u of users) {
    usersByRole[u.role] = (usersByRole[u.role] || 0) + 1;
    const lower = u.email.toLowerCase();
    if (emailLowerSet.has(lower)) duplicateEmails++;
    emailLowerSet.add(lower);
  }
  console.log('Users by role:', usersByRole);

  check('No duplicate emails', duplicateEmails === 0, `duplicates=${duplicateEmails}`);
  check('>= 500 Students', usersByRole.STUDENT >= 500, `count=${usersByRole.STUDENT}`);
  check('>= 100 Instructors', usersByRole.INSTRUCTOR >= 100, `count=${usersByRole.INSTRUCTOR}`);
  check('>= 20 Companies', usersByRole.COMPANY >= 20, `count=${usersByRole.COMPANY}`);
  check('>= 5 Admins', usersByRole.ADMIN >= 5, `count=${usersByRole.ADMIN}`);
  check('>= 100 Courses', courses.length >= 100, `count=${courses.length}`);

  // 3. Duplicate Constraints Check (Courses, Enrollments, Certificates)
  const seededUserIdSet = new Set(users.filter((u) => isSeededEmail(u.email)).map((u) => u.id));
  const seededCourses = courses.filter((c) => seededUserIdSet.has(c.instructorId));
  const seededCourseTitles = new Set();
  let dupCourseTitles = 0;
  for (const c of seededCourses) {
    if (seededCourseTitles.has(c.title)) dupCourseTitles++;
    seededCourseTitles.add(c.title);
  }
  check('No duplicate seeded course titles', dupCourseTitles === 0, `duplicates=${dupCourseTitles}`);

  const enrollKeySet = new Set();
  let dupEnrollments = 0;
  for (const e of enrollments) {
    const k = `${e.userId}:${e.courseId}`;
    if (enrollKeySet.has(k)) dupEnrollments++;
    enrollKeySet.add(k);
  }
  check('No duplicate enrollments', dupEnrollments === 0, `duplicates=${dupEnrollments}`);

  const credSet = new Set();
  let dupCreds = 0;
  for (const cert of certificates) {
    if (credSet.has(cert.credentialId)) dupCreds++;
    credSet.add(cert.credentialId);
  }
  check('Unique certificate credentialIds', dupCreds === 0, `duplicates=${dupCreds}`);

  // 4. Full Relational / Foreign-Key Integrity (ALL records checked)
  const userIds = new Set(users.map((u) => u.id));
  const courseIds = new Set(courses.map((c) => c.id));
  const chapterIds = new Set(chapters.map((ch) => ch.id));
  const walletIds = new Set(wallets.map((w) => w.id));
  const careerPathIds = new Set(careerPaths.map((cp) => cp.id));
  const oppIds = new Set(opportunities.map((o) => o.id));
  const appIds = new Set(applications.map((a) => a.id));
  const postIds = new Set(communityPosts.map((p) => p.id));

  const orphanCounts = {
    profiles: profiles.filter((p) => !userIds.has(p.userId)).length,
    courses: courses.filter((c) => !userIds.has(c.instructorId)).length,
    chapters: chapters.filter((ch) => !courseIds.has(ch.courseId)).length,
    lessons: lessons.filter((l) => !chapterIds.has(l.chapterId)).length,
    enrollments: enrollments.filter((e) => !userIds.has(e.userId) || !courseIds.has(e.courseId)).length,
    quizAttempts: quizAttempts.filter((q) => !userIds.has(q.userId) || !chapterIds.has(q.chapterId)).length,
    assessmentAttempts: assessmentAttempts.filter((a) => !userIds.has(a.userId) || !courseIds.has(a.courseId)).length,
    certificates: certificates.filter((c) => !userIds.has(c.recipientId) || !courseIds.has(c.courseId)).length,
    wallets: wallets.filter((w) => !userIds.has(w.userId)).length,
    walletTransactions: walletTransactions.filter((t) => !walletIds.has(t.walletId)).length,
    studentCareerGoals: studentCareerGoals.filter((g) => !userIds.has(g.studentId) || !careerPathIds.has(g.careerPathId)).length,
    opportunities: opportunities.filter((o) => !userIds.has(o.companyId)).length,
    applications: applications.filter((a) => !oppIds.has(a.opportunityId) || !userIds.has(a.studentId)).length,
    interviews: interviews.filter((i) => !appIds.has(i.applicationId) || !oppIds.has(i.opportunityId) || !userIds.has(i.studentId) || !userIds.has(i.companyId)).length,
    offers: offers.filter((o) => !appIds.has(o.applicationId) || !oppIds.has(o.opportunityId) || !userIds.has(o.studentId) || !userIds.has(o.companyId)).length,
    applicationTimeline: applicationTimeline.filter((t) => !appIds.has(t.applicationId)).length,
    communityPosts: communityPosts.filter((p) => !userIds.has(p.authorId)).length,
    comments: comments.filter((c) => !postIds.has(c.postId) || !userIds.has(c.authorId)).length,
    notifications: notifications.filter((n) => !userIds.has(n.userId)).length,
  };

  const totalCoreOrphans = Object.values(orphanCounts).reduce((a, b) => a + b, 0);
  check('Zero orphaned records across core collections', totalCoreOrphans === 0, JSON.stringify(orphanCounts));

  const orphanSeededMessages = messages.filter(
    (m) => (seededUserIdSet.has(m.senderId) || seededUserIdSet.has(m.recipientId)) && (!userIds.has(m.senderId) || !userIds.has(m.recipientId))
  );
  const nonSeedOrphanMessages = messages.filter(
    (m) => !seededUserIdSet.has(m.senderId) && !seededUserIdSet.has(m.recipientId) && (!userIds.has(m.senderId) || !userIds.has(m.recipientId))
  );
  check('Zero orphaned messages for seeded users', orphanSeededMessages.length === 0, `seededOrphans=${orphanSeededMessages.length}`);
  if (nonSeedOrphanMessages.length > 0) {
    warnings.push(`Preserved ${nonSeedOrphanMessages.length} pre-existing non-seed QA message(s) (e.g. ${nonSeedOrphanMessages[0].id})`);
  }

  // 5. Business Rules, Distributions & Curriculum Structure
  const seededCourseIds = new Set(seededCourses.map((c) => c.id));
  const seededChapters = chapters.filter((ch) => seededCourseIds.has(ch.courseId));
  const seededChapterIds = new Set(seededChapters.map((ch) => ch.id));
  const seededLessons = lessons.filter((l) => seededChapterIds.has(l.chapterId));

  const paidChapters = seededChapters.filter((ch) => !ch.isFree && ch.coinsCost === 50);
  const invalidFreemiumChapters = seededChapters.filter(
    (ch) => (ch.order <= 5 && (!ch.isFree || ch.coinsCost !== 0)) || (ch.order >= 6 && (ch.isFree || ch.coinsCost !== 50))
  );
  const badQuizzes = seededChapters.filter(
    (ch) => !ch.quiz || ch.quiz.rewardCoins !== 20 || !Array.isArray(ch.quiz.questions) || ch.quiz.questions.length < 3
  );
  const badLessons = seededLessons.filter(
    (l) => !l.content?.lead || !l.content?.codeSnippet || !Array.isArray(l.content?.keyTakeaways) || !Array.isArray(l.content?.blocks) || l.content.blocks[0]?.type !== 'TEXT'
  );
  const badFinalAssessments = seededCourses.filter(
    (c) => !c.finalAssessment?.questions || c.finalAssessment.questions.length < 5 || c.finalAssessment.totalQuestions !== c.finalAssessment.questions.length
  );

  check('Freemium chapter pricing consistent (0-5 free, 6+ cost 50)', invalidFreemiumChapters.length === 0 && paidChapters.length >= 50, `paidChapters=${paidChapters.length}, invalid=${invalidFreemiumChapters.length}`);
  check('All seeded chapters have valid 3+ question quizzes (20 coins)', badQuizzes.length === 0, `bad=${badQuizzes.length}`);
  check('All seeded lessons have UI-structured payload', badLessons.length === 0, `bad=${badLessons.length}`);
  check('All seeded courses have 5-question final assessments', badFinalAssessments.length === 0, `bad=${badFinalAssessments.length}`);

  // Instructor coverage
  const seededInstructors = users.filter((u) => u.role === 'INSTRUCTOR' && isSeededEmail(u.email));
  const courseCountByInstr = new Map(seededInstructors.map((i) => [i.id, 0]));
  for (const c of seededCourses) {
    if (courseCountByInstr.has(c.instructorId)) {
      courseCountByInstr.set(c.instructorId, courseCountByInstr.get(c.instructorId) + 1);
    }
  }
  const instructorsWithoutCourse = Array.from(courseCountByInstr.values()).filter((n) => n === 0).length;
  check('Every seeded instructor teaches >= 1 course', instructorsWithoutCourse === 0, `totalSeededInstructors=${seededInstructors.length}, zeroCourses=${instructorsWithoutCourse}`);

  // Distribution variety
  const courseStatuses = {};
  for (const c of courses) courseStatuses[c.status] = (courseStatuses[c.status] || 0) + 1;
  const appStatuses = {};
  for (const a of applications) appStatuses[a.status] = (appStatuses[a.status] || 0) + 1;
  console.log('Course statuses:', courseStatuses);
  console.log('Application statuses:', appStatuses);

  check('Course workflow diversity', ['PUBLISHED', 'APPROVED', 'PENDING_REVIEW', 'DRAFT', 'REJECTED'].every((s) => (courseStatuses[s] || 0) > 0), JSON.stringify(courseStatuses));
  check('Application lifecycle covers all 9 statuses', ['PENDING', 'REVIEWING', 'SHORTLISTED', 'INTERVIEW', 'OFFERED', 'ACCEPTED', 'REJECTED', 'WITHDRAWN', 'CANCELLED'].every((s) => (appStatuses[s] || 0) > 0), JSON.stringify(appStatuses));

  // 6. Wallet Ledger Consistency (100% check across seeded students)
  const txSumByWallet = new Map();
  for (const tx of walletTransactions) {
    txSumByWallet.set(tx.walletId, (txSumByWallet.get(tx.walletId) || 0) + tx.amount);
  }
  const seededStudentIds = new Set(users.filter((u) => u.role === 'STUDENT' && isSeededEmail(u.email)).map((u) => u.id));
  const seededWallets = wallets.filter((w) => seededStudentIds.has(w.userId));
  const mismatchedWallets = seededWallets.filter((w) => w.balance !== (txSumByWallet.get(w.id) || 0));
  const negativeWallets = seededWallets.filter((w) => w.balance < 0);
  check('All seeded student wallets match transaction sums', mismatchedWallets.length === 0 && negativeWallets.length === 0 && seededWallets.length >= 500, `seededWallets=${seededWallets.length}, mismatches=${mismatchedWallets.length}, negative=${negativeWallets.length}`);

  // 7. Messages & Notification Coverage
  const convIdSet = new Set(messages.map((m) => m.conversationId));
  const notifByRole = { STUDENT: 0, INSTRUCTOR: 0, COMPANY: 0, ADMIN: 0 };
  const userRoleMap = new Map(users.map((u) => [u.id, u.role]));
  let unreadNotifs = 0;
  for (const n of notifications) {
    const r = userRoleMap.get(n.userId);
    if (r) notifByRole[r] = (notifByRole[r] || 0) + 1;
    if (!n.isRead) unreadNotifs++;
  }
  console.log('Notifications by recipient role:', notifByRole, `(unread=${unreadNotifs}/${notifications.length})`);
  check('Active DM conversations seeded (>= 80 conversations)', convIdSet.size >= 80, `conversations=${convIdSet.size}, messages=${messages.length}`);
  check('Notifications cover Students, Instructors, Companies & Admins', Object.values(notifByRole).every((n) => n > 0) && unreadNotifs > 0, JSON.stringify(notifByRole));

  // 8. Demo Accounts Password & Data Verification
  const demoEmails = [
    'student.demo@skillority.app',
    'instructor.demo@skillority.app',
    'recruiter.demo@skillority.app',
    'admin.demo@skillority.app',
  ];
  for (const email of demoEmails) {
    const u = users.find((x) => x.email === email);
    const pwOk = u ? await comparePassword(DEMO_PASSWORD, u.passwordHash) : false;
    check(`Demo login credentials verified (${email})`, Boolean(u && u.isActive && u.isVerified && pwOk), u ? `role=${u.role}` : 'missing');
  }

  const studDemo = users.find((u) => u.email === 'student.demo@skillority.app');
  const instrDemo = users.find((u) => u.email === 'instructor.demo@skillority.app');
  const recrDemo = users.find((u) => u.email === 'recruiter.demo@skillority.app');
  if (studDemo) {
    const demoEnrolls = enrollments.filter((e) => e.userId === studDemo.id);
    const paidChapterIdSet = new Set(paidChapters.map((ch) => ch.id));
    const hasPaidUnlock = demoEnrolls.some((e) => (e.unlockedChapterIds || []).some((id) => paidChapterIdSet.has(id)));
    const demoWallet = wallets.find((w) => w.userId === studDemo.id);
    const demoApps = applications.filter((a) => a.studentId === studDemo.id);
    check('student.demo dashboard completeness', demoEnrolls.length >= 5 && hasPaidUnlock && Boolean(demoWallet) && demoApps.length >= 3, `enrollments=${demoEnrolls.length}, paidUnlocked=${hasPaidUnlock}, balance=${demoWallet?.balance}, apps=${demoApps.length}`);
  }
  if (instrDemo) {
    const demoCourses = courses.filter((c) => c.instructorId === instrDemo.id);
    const statuses = new Set(demoCourses.map((c) => c.status));
    check('instructor.demo course workflow coverage', statuses.has('PUBLISHED') && statuses.has('PENDING_REVIEW') && statuses.has('DRAFT'), `total=${demoCourses.length}, statuses=${Array.from(statuses).join(',')}`);
  }
  if (recrDemo) {
    const demoOpps = opportunities.filter((o) => o.companyId === recrDemo.id);
    const demoApps = applications.filter((a) => demoOpps.some((o) => o.id === a.opportunityId));
    check('recruiter.demo opportunities & applicants present', demoOpps.length >= 3 && demoApps.length >= 3, `opps=${demoOpps.length}, apps=${demoApps.length}`);
  }

  const elapsed = ((Date.now() - start) / 1000).toFixed(2);
  console.log('\n-------------------------------------------------------------------');
  if (warnings.length) {
    console.log('Warnings (non-blocking pre-existing artifacts):');
    warnings.forEach((w) => console.log('  - ' + w));
  }
  console.log(`Validation completed in ${elapsed}s — Failures: ${failures.length}`);
  console.log('===================================================================');

  if (failures.length > 0) {
    process.exitCode = 1;
  }
}

runValidation()
  .catch((err) => {
    console.error('Validation error:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
