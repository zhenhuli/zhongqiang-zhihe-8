import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

export const healthCheck = () => api.get('/health');

export const getMembers = () => api.get('/members');
export const getMemberById = (id) => api.get(`/members/${id}`);

export const getIterations = () => api.get('/iterations');
export const getIterationById = (id) => api.get(`/iterations/${id}`);
export const createIteration = (data) => api.post('/iterations', data);
export const updateIteration = (id, data) => api.put(`/iterations/${id}`, data);

export const getTags = () => api.get('/tags');
export const getTagById = (id) => api.get(`/tags/${id}`);

export const getStatusFlow = () => api.get('/tasks/status-flow');

export const getTasks = (params = {}) => {
  const { iterationId, assigneeId, status, page, pageSize } = params;
  const searchParams = new URLSearchParams();
  if (iterationId) searchParams.append('iterationId', iterationId);
  if (assigneeId) searchParams.append('assigneeId', assigneeId);
  if (status) searchParams.append('status', status);
  if (page) searchParams.append('page', page);
  if (pageSize) searchParams.append('pageSize', pageSize);
  
  return api.get(`/tasks?${searchParams.toString()}`);
};

export const getTaskById = (id) => api.get(`/tasks/${id}`);
export const createTask = (data) => api.post('/tasks', data);
export const updateTask = (id, data) => api.put(`/tasks/${id}`, data);
export const deleteTask = (id) => api.delete(`/tasks/${id}`);
export const assignTask = (id, assigneeId) => api.post(`/tasks/${id}/assign`, { assigneeId });
export const updateTaskStatus = (id, status) => api.post(`/tasks/${id}/status`, { status });
export const addTaskNote = (id, content) => api.post(`/tasks/${id}/notes`, { content });

export default api;
