import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.middleware.js';
import {
  listUsers,
  getUserById,
  updateUserStatus,
  getReviewQueue,
  getStats,
  getActivityLogs,
  getReports,
} from '../controllers/admin.controller.js';

const router = Router();

// Strictly Admin-only platform operations
router.get('/users', requireAuth, requireRole('ADMIN'), listUsers);
router.get('/users/:id', requireAuth, requireRole('ADMIN'), getUserById);
router.patch('/users/:id/status', requireAuth, requireRole('ADMIN'), updateUserStatus);
router.get('/courses/reviews', requireAuth, requireRole('ADMIN'), getReviewQueue);
router.get('/stats', requireAuth, requireRole('ADMIN'), getStats);
router.get('/activity', requireAuth, requireRole('ADMIN'), getActivityLogs);
router.get('/reports', requireAuth, requireRole('ADMIN'), getReports);

export default router;
