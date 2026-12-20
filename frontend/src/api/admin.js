import apiClient from './client';

export const apiError = (err, fallback) => {
  const d = err?.response?.data?.detail;
  return typeof d === 'string' ? d : fallback;
};

export const getSummary = async () => (await apiClient.get('/admin/analytics-summary')).data;
export const getAdminProducts = async () => (await apiClient.get('/admin/products')).data;
export const getUsers = async () => (await apiClient.get('/admin/users')).data;
export const updateUserRole = async (id, role) =>
  (await apiClient.put(`/admin/users/${id}/role`, { role })).data;
export const getActivityLog = async () => (await apiClient.get('/admin/activity-log')).data;

export const uploadImage = async (file) => {
  const form = new FormData();
  form.append('file', file);
  const res = await apiClient.post('/admin/upload', form);
  return res.data.url;
};

export const saveProduct = async (id, data) =>
  id
    ? (await apiClient.put(`/products/${id}`, data)).data
    : (await apiClient.post('/products/', data)).data;
export const removeProduct = async (id) => (await apiClient.delete(`/products/${id}`)).data;

export const addCategory = async (name) => (await apiClient.post('/categories/', { name })).data;
export const renameCategory = async (id, name) =>
  (await apiClient.put(`/categories/${id}`, { name })).data;
export const removeCategory = async (id) => (await apiClient.delete(`/categories/${id}`)).data;