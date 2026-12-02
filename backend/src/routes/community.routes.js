import { Router } from 'express';
import { requireAuth, requireVerified } from '../middleware/auth.middleware.js';
import { validate } from '../validators/auth.validators.js';
import { createPostSchema, createCommentSchema } from '../validators/community.validators.js';
import {
  listPosts,
  getPost,
  createPost,
  toggleLike,
  addComment,
} from '../controllers/community.controller.js';

const router = Router();

router.get('/posts', listPosts);
router.get('/posts/:id', getPost);
router.post('/posts', requireAuth, requireVerified, validate(createPostSchema), createPost);
router.post('/posts/:id/like', requireAuth, requireVerified, toggleLike);
router.post('/posts/:id/comments', requireAuth, requireVerified, validate(createCommentSchema), addComment);

export default router;
