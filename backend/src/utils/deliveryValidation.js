export function parseDeliveryDate(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return null;

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

export function validateCreateDeliveryInput({
  vendorId,
  canCount,
  deliveryDate,
  totalCost,
}) {
  const errors = [];

  if (totalCost !== undefined) {
    errors.push('Total cost is calculated by the server and cannot be provided');
  }

  if (!vendorId || typeof vendorId !== 'string' || vendorId.trim().length === 0) {
    errors.push('Vendor is required');
  }

  const parsedCanCount = Number(canCount);
  if (
    canCount === undefined ||
    canCount === null ||
    !Number.isInteger(parsedCanCount) ||
    parsedCanCount <= 0
  ) {
    errors.push('Can count must be greater than zero');
  }

  if (!deliveryDate) {
    errors.push('Delivery date is required');
  } else if (!parseDeliveryDate(deliveryDate)) {
    errors.push('Delivery date is invalid');
  }

  return errors;
}
