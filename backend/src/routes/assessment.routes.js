import { Router } from 'express';
import { requireAuth, requireRole, requireVerified } from '../middleware/auth.middleware.js';
import {
  submitQuiz,
  submitAssessment,
  submitQuickTest,
  claimCompletionCertificate,
  getCertificates,
  verifyCertificate,
} from '../controllers/assessment.controller.js';

const router = Router();

// Chapter quiz, lesson quick test & course assessment submissions
router.post('/lessons/:lessonId/quick-test', requireAuth, requireVerified, requireRole('STUDENT'), submitQuickTest);
router.post('/quizzes/:chapterId/submit', requireAuth, requireVerified, requireRole('STUDENT'), submitQuiz);
router.post('/courses/:courseId/submit', requireAuth, requireVerified, requireRole('STUDENT'), submitAssessment);

// Separate Certificate endpoints
router.post('/courses/:courseId/claim-completion', requireAuth, requireVerified, requireRole('STUDENT'), claimCompletionCertificate);
router.get('/my-certificates', requireAuth, requireVerified, requireRole('STUDENT'), getCertificates);

// Public certificate verification
router.get('/verify/:credentialId', verifyCertificate);

export default router;
