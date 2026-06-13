import api from './axios.js';

export async function fetchDashboardSummary() {
  const { data } = await api.get('/dashboard/summary');
  return data;
}

export async function fetchMonthlyConsumption() {
  const { data } = await api.get('/dashboard/monthly-consumption');
  return data;
}

export async function fetchMonthlyExpenses() {
  const { data } = await api.get('/dashboard/monthly-expenses');
  return data;
}

export async function fetchVendorDistribution() {
  const { data } = await api.get('/dashboard/vendor-distribution');
  return data;
}

export async function fetchRecentDeliveries() {
  const { data } = await api.get('/dashboard/recent-deliveries');
  return data;
}
