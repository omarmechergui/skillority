import { Router } from 'express';
import { requireAuth, requireRole, requireVerified, optionalAuth } from '../middleware/auth.middleware.js';
import { validate } from '../validators/auth.validators.js';
import {
  createCareerPathSchema,
  updateCareerPathSchema,
  setCareerGoalSchema,
  createOpportunitySchema,
  updateOpportunitySchema,
  applyOpportunitySchema,
  updateApplicationStatusSchema,
  evaluateCandidateSchema,
  scheduleInterviewSchema,
  updateInterviewSchema,
  createOfferSchema,
  respondOfferSchema,
} from '../validators/career.validators.js';
import {
  listCareerPaths,
  getCareerPathBySlug,
  createCareerPath,
  updateCareerPath,
  deleteCareerPath,
  getMyCareerGoals,
  setCareerGoal,
  deleteCareerGoal,
  getCareerProgress,
  listOpportunities,
  getOpportunity,
  createOpportunity,
  updateOpportunity,
  closeOpportunity,
  apply,
  getMyApplications,
  withdrawApplication,
  getCompanyDashboardMetrics,
  getCompanyApplications,
  getCompanyApplicationDetails,
  evaluateCandidate,
  updateApplicationStatus,
  scheduleInterview,
  updateInterview,
  createOffer,
  respondToOffer,
  getAdminOverview,
  moderateOpportunity,
} from '../controllers/career.controller.js';
import {
  searchTalent,
  getTalentProfile,
  listSavedCandidates,
  saveCandidate,
  unsaveCandidate,
  listSavedOpportunities,
  saveOpportunity,
  unsaveOpportunity,
} from '../controllers/talent.controller.js';

const router = Router();

// ============================================================================
// MODULE 3A: CAREER PATHS & STUDENT GOALS
// ============================================================================

// Public / Discoverable career paths
router.get('/paths', listCareerPaths);
router.get('/paths/:slug', getCareerPathBySlug);

// Student Career Goals & Progress
router.get('/goals', requireAuth, requireRole('STUDENT'), getMyCareerGoals);
router.post('/goals', requireAuth, requireRole('STUDENT'), validate(setCareerGoalSchema), setCareerGoal);
router.delete('/goals/:careerPathId', requireAuth, requireRole('STUDENT'), deleteCareerGoal);
router.get('/progress/:careerPathId', requireAuth, requireRole('STUDENT'), getCareerProgress);

// Admin: Career Paths Management
router.post('/paths', requireAuth, requireRole('ADMIN'), validate(createCareerPathSchema), createCareerPath);
router.patch('/paths/:id', requireAuth, requireRole('ADMIN'), validate(updateCareerPathSchema), updateCareerPath);
router.delete('/paths/:id', requireAuth, requireRole('ADMIN'), deleteCareerPath);

// ============================================================================
// MODULE 3B & 3C: OPPORTUNITIES & APPLICATIONS
// ============================================================================

// Public / Student Opportunity Marketplace
router.get('/opportunities', optionalAuth, listOpportunities);
router.get('/opportunities/:id', optionalAuth, getOpportunity);

// Student Applications
router.post('/opportunities/:opportunityId/apply', requireAuth, requireVerified, requireRole('STUDENT'), validate(applyOpportunitySchema), apply);
router.get('/my-applications', requireAuth, requireVerified, requireRole('STUDENT'), getMyApplications);
router.post('/applications/:applicationId/withdraw', requireAuth, requireVerified, requireRole('STUDENT'), withdrawApplication);
router.post('/offers/:offerId/respond', requireAuth, requireVerified, requireRole('STUDENT'), validate(respondOfferSchema), respondToOffer);

// ============================================================================
// MODULE 3D & 3F: COMPANY RECRUITMENT & WORKFLOWS
// ============================================================================

// Company Management
router.get('/company/dashboard', requireAuth, requireVerified, requireRole('COMPANY'), getCompanyDashboardMetrics);
router.post('/opportunities', requireAuth, requireVerified, requireRole('COMPANY'), validate(createOpportunitySchema), createOpportunity);
router.patch('/opportunities/:id', requireAuth, requireVerified, requireRole('COMPANY'), validate(updateOpportunitySchema), updateOpportunity);
router.post('/opportunities/:id/close', requireAuth, requireVerified, requireRole('COMPANY'), closeOpportunity);

// Company Applicants & Evaluations
router.get('/applications', requireAuth, requireVerified, requireRole('COMPANY'), getCompanyApplications);
router.get('/applications/:applicationId', requireAuth, requireVerified, requireRole('COMPANY'), getCompanyApplicationDetails);
router.post('/applications/:applicationId/evaluate', requireAuth, requireVerified, requireRole('COMPANY'), validate(evaluateCandidateSchema), evaluateCandidate);
router.patch('/applications/:applicationId/status', requireAuth, requireVerified, requireRole('COMPANY'), validate(updateApplicationStatusSchema), updateApplicationStatus);

// Company Interviews & Offers
router.post('/applications/:applicationId/interviews', requireAuth, requireVerified, requireRole('COMPANY'), validate(scheduleInterviewSchema), scheduleInterview);
router.patch('/interviews/:interviewId', requireAuth, requireVerified, requireRole('COMPANY'), validate(updateInterviewSchema), updateInterview);
router.post('/applications/:applicationId/offers', requireAuth, requireVerified, requireRole('COMPANY'), validate(createOfferSchema), createOffer);

// ============================================================================
// MODULE 3G: ADMIN OVERSIGHT & MODERATION
// ============================================================================

// Admin Oversight
router.get('/admin/overview', requireAuth, requireRole('ADMIN'), getAdminOverview);
router.patch('/admin/opportunities/:id/moderate', requireAuth, requireRole('ADMIN'), moderateOpportunity);

// Student Saved Opportunities
router.get('/saved-opportunities', requireAuth, requireVerified, requireRole('STUDENT'), listSavedOpportunities);
router.post('/saved-opportunities/:opportunityId', requireAuth, requireVerified, requireRole('STUDENT'), saveOpportunity);
router.delete('/saved-opportunities/:opportunityId', requireAuth, requireVerified, requireRole('STUDENT'), unsaveOpportunity);

// Company Talent Discovery & Saved Candidates
router.get('/talent', requireAuth, requireVerified, requireRole('COMPANY'), searchTalent);
router.get('/talent/saved', requireAuth, requireVerified, requireRole('COMPANY'), listSavedCandidates);
router.post('/talent/saved/:studentId', requireAuth, requireVerified, requireRole('COMPANY'), saveCandidate);
router.delete('/talent/saved/:studentId', requireAuth, requireVerified, requireRole('COMPANY'), unsaveCandidate);
router.get('/talent/:studentId', requireAuth, requireVerified, requireRole('COMPANY'), getTalentProfile);

export default router;
