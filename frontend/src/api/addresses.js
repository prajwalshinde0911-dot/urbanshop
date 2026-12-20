import apiClient from './client';

export const getAddresses = async () => (await apiClient.get('/addresses/')).data;
export const createAddress = async (data) => (await apiClient.post('/addresses/', data)).data;
export const updateAddress = async (id, data) => (await apiClient.put(`/addresses/${id}`, data)).data;
export const deleteAddress = async (id) => (await apiClient.delete(`/addresses/${id}`)).data;