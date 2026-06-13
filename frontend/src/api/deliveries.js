import api from './axios.js';

export async function fetchDeliveries({
  page = 1,
  limit = 10,
  vendorId = '',
  startDate = '',
  endDate = '',
} = {}) {
  const { data } = await api.get('/deliveries', {
    params: {
      page,
      limit,
      vendorId: vendorId || undefined,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
    },
  });
  return data;
}

export async function fetchDeliveryById(id) {
  const { data } = await api.get(`/deliveries/${id}`);
  return data;
}

export async function createDelivery(payload) {
  const { data } = await api.post('/deliveries', payload);
  return data;
}

export async function deleteDelivery(id) {
  const { data } = await api.delete(`/deliveries/${id}`);
  return data;
}
