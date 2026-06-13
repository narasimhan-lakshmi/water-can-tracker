import api from './axios.js';

export async function fetchMonthlyReport({ year, month }) {
  const { data } = await api.get('/reports/monthly', {
    params: { year, month },
  });
  return data;
}

function downloadBlob(blob, filename) {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

export async function downloadMonthlyExcel({ year, month, label }) {
  const { data } = await api.get('/reports/monthly/export/excel', {
    params: { year, month },
    responseType: 'blob',
  });

  const safeLabel = label.replace(/\s+/g, '_').toLowerCase();
  downloadBlob(data, `water_can_report_${safeLabel}.xlsx`);
}

export async function downloadMonthlyPdf({ year, month, label }) {
  const { data } = await api.get('/reports/monthly/export/pdf', {
    params: { year, month },
    responseType: 'blob',
  });

  const safeLabel = label.replace(/\s+/g, '_').toLowerCase();
  downloadBlob(data, `water_can_report_${safeLabel}.pdf`);
}
