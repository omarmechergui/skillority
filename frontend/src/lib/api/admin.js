import api from '../apiClient.js';

export const adminApi = {
  getStats: () => api.get('/admin/stats'),
  getUsers: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return api.get(`/admin/users${query ? `?${query}` : ''}`);
  },
  getUserById: (id) => api.get(`/admin/users/${id}`),
  updateUserStatus: (id, isActive) =>
    api.patch(`/admin/users/${id}/status`, { isActive }),
  getCourseReviews: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return api.get(`/admin/courses/reviews${query ? `?${query}` : ''}`);
  },
  decideCourseReview: (courseId, status, reviewNote) =>
    api.post(`/courses/${courseId}/review-decision`, { status, reviewNote }),
  inviteInstructor: (email) =>
    api.post('/auth/admin/instructors/invite', { email }),
  getActivityLogs: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return api.get(`/admin/activity${query ? `?${query}` : ''}`);
  },
  getReports: () => api.get('/admin/reports'),
};

export default adminApi;
