import api from '../apiClient.js';

function buildQueryString(params = {}) {
  const clean = Object.entries(params).filter(
    ([_, v]) => v !== undefined && v !== null && v !== '' && v !== 'undefined' && v !== 'null'
  );
  if (clean.length === 0) return '';
  return `?${new URLSearchParams(clean).toString()}`;
}

export const careerApi = {
  // --------------------------------------------------------------------------
  // MODULE 3A: CAREER PATHS & STUDENT GOALS
  // --------------------------------------------------------------------------
  getCareerPaths: (params = {}) =>
    api.get(`/careers/paths${buildQueryString(params)}`, { requiresAuth: false }),
  getCareerPath: (slug) =>
    api.get(`/careers/paths/${slug}`, { requiresAuth: false }),
  getMyCareerGoals: () =>
    api.get('/careers/goals'),
  setCareerGoal: (data) =>
    api.post('/careers/goals', data),
  deleteCareerGoal: (careerPathId) =>
    api.delete(`/careers/goals/${careerPathId}`),
  getCareerProgress: (careerPathId) =>
    api.get(`/careers/progress/${careerPathId}`),
  createCareerPath: (data) =>
    api.post('/careers/paths', data),
  updateCareerPath: (id, data) =>
    api.patch(`/careers/paths/${id}`, data),
  deleteCareerPath: (id) =>
    api.delete(`/careers/paths/${id}`),

  // --------------------------------------------------------------------------
  // MODULE 3B: INTERNSHIPS & OPPORTUNITIES MARKETPLACE
  // --------------------------------------------------------------------------
  getOpportunities: (params = {}) =>
    api.get(`/careers/opportunities${buildQueryString(params)}`, { requiresAuth: false }),
  getOpportunity: (id) =>
    api.get(`/careers/opportunities/${id}`, { requiresAuth: false }),
  createOpportunity: (data) =>
    api.post('/careers/opportunities', data),
  updateOpportunity: (id, data) =>
    api.patch(`/careers/opportunities/${id}`, data),
  closeOpportunity: (id) =>
    api.post(`/careers/opportunities/${id}/close`, {}),

  // --------------------------------------------------------------------------
  // MODULE 3C: STUDENT APPLICATIONS
  // --------------------------------------------------------------------------
  applyToOpportunity: (id, payload) => {
    const body = typeof payload === 'string' ? { notes: payload, coverLetter: payload } : payload;
    return api.post(`/careers/opportunities/${id}/apply`, body);
  },
  getMyApplications: () =>
    api.get('/careers/my-applications'),
  withdrawApplication: (applicationId, reason = '') =>
    api.post(`/careers/applications/${applicationId}/withdraw`, { reason }),

  // --------------------------------------------------------------------------
  // MODULE 3D: COMPANY RECRUITMENT MANAGEMENT
  // --------------------------------------------------------------------------
  getCompanyDashboardMetrics: () =>
    api.get('/careers/company/dashboard'),
  getCompanyApplications: (params = {}) =>
    api.get(`/careers/applications${buildQueryString(params)}`),
  getCompanyApplicationDetails: (applicationId) =>
    api.get(`/careers/applications/${applicationId}`),
  evaluateCandidate: (applicationId, data) =>
    api.post(`/careers/applications/${applicationId}/evaluate`, data),
  updateApplicationStatus: (id, status, notes = '', internalNotes = '') =>
    api.patch(`/careers/applications/${id}/status`, {
      status,
      notes: notes || '',
      internalNotes: internalNotes || '',
    }),

  // --------------------------------------------------------------------------
  // MODULE 3F: INTERVIEWS & OFFERS
  // --------------------------------------------------------------------------
  scheduleInterview: (applicationId, data) =>
    api.post(`/careers/applications/${applicationId}/interviews`, data),
  updateInterview: (interviewId, data) =>
    api.patch(`/careers/interviews/${interviewId}`, data),
  createOffer: (applicationId, data) =>
    api.post(`/careers/applications/${applicationId}/offers`, data),
  respondToOffer: (offerId, data) =>
    api.post(`/careers/offers/${offerId}/respond`, data),

  // --------------------------------------------------------------------------
  // MODULE 3G: ADMIN MODERATION
  // --------------------------------------------------------------------------
  getAdminRecruitmentOverview: () =>
    api.get('/careers/admin/overview'),
  moderateOpportunity: (id, data) =>
    api.patch(`/careers/admin/opportunities/${id}/moderate`, data),

  // --------------------------------------------------------------------------
  // MODULE 3H: TALENT DISCOVERY & SAVED ITEMS
  // --------------------------------------------------------------------------
  searchTalent: (params = {}) =>
    api.get(`/careers/talent${buildQueryString(params)}`),
  getTalentProfile: (studentId) =>
    api.get(`/careers/talent/${studentId}`),
  getSavedCandidates: () =>
    api.get('/careers/talent/saved'),
  saveCandidate: (studentId, note = null) =>
    api.post(`/careers/talent/saved/${studentId}`, note !== null ? { note } : {}),
  unsaveCandidate: (studentId) =>
    api.delete(`/careers/talent/saved/${studentId}`),
  getSavedOpportunities: () =>
    api.get('/careers/saved-opportunities'),
  saveOpportunity: (opportunityId) =>
    api.post(`/careers/saved-opportunities/${opportunityId}`, {}),
  unsaveOpportunity: (opportunityId) =>
    api.delete(`/careers/saved-opportunities/${opportunityId}`),
};

export default careerApi;
