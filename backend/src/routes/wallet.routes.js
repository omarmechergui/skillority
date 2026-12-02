import { Router } from 'express';
import { requireAuth, requireRole, requireVerified } from '../middleware/auth.middleware.js';
import {
  getWallet,
  getPackages,
  claimDailyLogin,
  initiateAdSession,
  claimAdReward,
  getDailyMissions,
  claimDailyMission,
} from '../controllers/wallet.controller.js';

const router = Router();

router.get('/', requireAuth, requireVerified, requireRole('STUDENT'), getWallet);
router.get('/packages', getPackages); // Public or authenticated packages pricing
router.get('/missions', requireAuth, requireVerified, requireRole('STUDENT'), getDailyMissions);
router.post('/missions/:missionId/claim', requireAuth, requireVerified, requireRole('STUDENT'), claimDailyMission);
router.post('/claim-daily-login', requireAuth, requireVerified, requireRole('STUDENT'), claimDailyLogin);
router.post('/ad-session/initiate', requireAuth, requireVerified, requireRole('STUDENT'), initiateAdSession);
router.post('/claim-ad-reward', requireAuth, requireVerified, requireRole('STUDENT'), claimAdReward);

export default router;
