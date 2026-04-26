import api from './axios.js';

export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getCurrentUser: () => api.get('/auth/me'),
};

export const userApi = {
  getUsers: (limit = 50, offset = 0) => 
    api.get(`/users?limit=${limit}&offset=${offset}`),
  createUser: (data) => api.post('/users', data),
  updateUserRole: (userId, role) => 
    api.patch(`/users/${userId}/role`, { role }),
};

export const taskApi = {
  getTasks: (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.status) params.append('status', filters.status);
    if (filters.priority) params.append('priority', filters.priority);
    if (filters.assignedToId) params.append('assignedToId', filters.assignedToId);
    if (filters.search) params.append('search', filters.search);
    if (filters.limit) params.append('limit', filters.limit);
    if (filters.offset) params.append('offset', filters.offset);
    return api.get(`/tasks?${params}`);
  },
  getTask: (taskId) => api.get(`/tasks/${taskId}`),
  createTask: (data) => api.post('/tasks', data),
  updateTask: (taskId, data) => api.patch(`/tasks/${taskId}`, data),
  deleteTask: (taskId) => api.delete(`/tasks/${taskId}`),
};

export const auditApi = {
  getAuditLogs: (limit = 50, offset = 0) =>
    api.get(`/audit-logs?limit=${limit}&offset=${offset}`),
  getTaskAuditLogs: (taskId) =>
    api.get(`/audit-logs/tasks/${taskId}`),
};
