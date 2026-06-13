const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function buildHttpError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

export function parseReportPeriod(year, month) {
  const parsedYear = parseInt(year, 10);
  const parsedMonth = parseInt(month, 10);

  if (!parsedYear || parsedYear < 2000 || parsedYear > 2100) {
    throw buildHttpError('Valid year is required', 400);
  }

  if (!parsedMonth || parsedMonth < 1 || parsedMonth > 12) {
    throw buildHttpError('Valid month (1-12) is required', 400);
  }

  const start = new Date(parsedYear, parsedMonth - 1, 1);
  const end = new Date(parsedYear, parsedMonth, 0, 23, 59, 59, 999);

  return {
    year: parsedYear,
    month: parsedMonth,
    label: `${MONTH_NAMES[parsedMonth - 1]} ${parsedYear}`,
    start,
    end,
  };
}

export function formatReportDelivery(delivery) {
  return {
    id: delivery.id,
    date: delivery.deliveryDate,
    vendor: delivery.vendor.name,
    canCount: delivery.canCount,
    pricePerCan: delivery.vendor.pricePerCan,
    totalCost: delivery.totalCost,
    createdBy: delivery.user.name,
    remarks: delivery.remarks || '',
  };
}
