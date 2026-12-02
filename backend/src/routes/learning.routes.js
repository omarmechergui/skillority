import { Router } from 'express';
import { requireAuth, requireRole, requireVerified } from '../middleware/auth.middleware.js';
import {
  enroll,
  getMyEnrollments,
  completeLesson,
  unlockChapter,
} from '../controllers/learning.controller.js';

const router = Router();

router.post('/enroll/:courseId', requireAuth, requireVerified, requireRole('STUDENT'), enroll);
router.get('/my-courses', requireAuth, requireVerified, requireRole('STUDENT'), getMyEnrollments);
router.post('/courses/:courseId/lessons/:lessonId/complete', requireAuth, requireVerified, requireRole('STUDENT'), completeLesson);
router.post('/courses/:courseId/chapters/:chapterId/unlock', requireAuth, requireVerified, requireRole('STUDENT'), unlockChapter);

export default router;
