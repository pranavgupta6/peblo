import api from './axios'

export const notesAPI = {
  // Notes CRUD
  getAll: (params) => api.get('/notes', { params }),
  getById: (id) => api.get(`/notes/${id}`),
  create: (data) => api.post('/notes', data),
  update: (id, data) => api.patch(`/notes/${id}`, data),
  delete: (id) => api.delete(`/notes/${id}`),

  // Note actions
  toggleArchive: (id) => api.patch(`/notes/${id}/archive`),
  share: (id) => api.post(`/notes/${id}/share`),
  revokeShare: (id) => api.delete(`/notes/${id}/share`),

  // AI
  generateInsights: (noteId) => api.post('/ai/generate', { noteId }),

  // Dashboard
  getInsights: () => api.get('/notes/insights'),

  // Public
  getShared: (shareId) => api.get(`/shared/${shareId}`)
}
