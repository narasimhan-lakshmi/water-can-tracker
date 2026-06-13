import api from './axios.js';

export async function fetchVendors({
  page = 1,
  limit = 10,
  search = '',
  status = '',
} = {}) {
  const { data } = await api.get('/vendors', {
    params: {
      page,
      limit,
      search: search || undefined,
      status: status || undefined,
    },
  });
  return data;
}

export async function fetchVendorById(id) {
  const { data } = await api.get(`/vendors/${id}`);
  return data;
}

export async function createVendor(payload) {
  const { data } = await api.post('/vendors', payload);
  return data;
}

export async function updateVendor(id, payload) {
  const { data } = await api.put(`/vendors/${id}`, payload);
  return data;
}

export async function deactivateVendor(id) {
  const { data } = await api.delete(`/vendors/${id}`);
  return data;
}
