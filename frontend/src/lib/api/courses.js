import api from '../apiClient.js';

export const coursesApi = {
  // Note: Authorization header is sent automatically by apiClient when logged in
  // so backend optionalAuth authorizes owner-instructor filters and enrolled lesson content,
  // while unauthenticated visitors still browse public courses cleanly.
  getCourses: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return api.get(`/courses${query ? `?${query}` : ''}`, {
      requiresAuth: Boolean(params.instructorId),
    });
  },
  getCourse: (id, params = {}) => {
    const query = new URLSearchParams(params).toString();
    return api.get(`/courses/${id}${query ? `?${query}` : ''}`);
  },
  getInstructorDashboard: () => api.get('/courses/instructor/dashboard'),
  getInstructorStudents: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return api.get(`/courses/instructor/students${query ? `?${query}` : ''}`);
  },
  getInstructorStudentDetail: (studentId) => api.get(`/courses/instructor/students/${studentId}`),
  createCourse: (data) => api.post('/courses', data),
  updateCourse: (id, data) => api.patch(`/courses/${id}`, data),
  deleteCourse: (id) => api.delete(`/courses/${id}`),
  addChapter: (courseId, data) => api.post(`/courses/${courseId}/chapters`, data),
  updateChapter: (chapterId, data) => api.patch(`/courses/chapters/${chapterId}`, data),
  addLesson: (chapterId, data) => api.post(`/courses/chapters/${chapterId}/lessons`, data),
  updateLesson: (lessonId, data) => api.patch(`/courses/lessons/${lessonId}`, data),
  submitForReview: (courseId) => api.post(`/courses/${courseId}/submit-review`, {}),
};

export default coursesApi;
