import { Router } from 'express';
import { requireAuth, requireVerified } from '../middleware/auth.middleware.js';
import {
  getConversations,
  getMessages,
  sendMessage,
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from '../controllers/messaging.controller.js';

const router = Router();

// One-to-one Conversations & Messages
router.get('/conversations', requireAuth, getConversations);
router.get('/conversations/:conversationId', requireAuth, getMessages);
router.post('/conversations/:conversationId', requireAuth, requireVerified, sendMessage);

// Notifications stream
router.get('/notifications', requireAuth, getNotifications);
router.patch('/notifications/read-all', requireAuth, markAllNotificationsRead);
router.patch('/notifications/:id/read', requireAuth, markNotificationRead);

export default router;
