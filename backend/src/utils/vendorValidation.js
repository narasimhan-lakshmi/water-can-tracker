const VALID_STATUSES = ['ACTIVE', 'INACTIVE'];

export function validateCreateVendorInput({ name, phone, pricePerCan, status }) {
  const errors = [];

  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    errors.push('Name is required');
  }

  if (!phone || typeof phone !== 'string' || phone.trim().length === 0) {
    errors.push('Phone is required');
  }

  const price = Number(pricePerCan);
  if (pricePerCan === undefined || pricePerCan === null || Number.isNaN(price) || price <= 0) {
    errors.push('Price per can must be greater than zero');
  }

  if (status && !VALID_STATUSES.includes(status)) {
    errors.push('Status must be ACTIVE or INACTIVE');
  }

  return errors;
}

export function validateUpdateVendorInput({ name, phone, pricePerCan, status }) {
  const errors = [];

  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim().length === 0) {
      errors.push('Name cannot be empty');
    }
  }

  if (phone !== undefined) {
    if (typeof phone !== 'string' || phone.trim().length === 0) {
      errors.push('Phone cannot be empty');
    }
  }

  if (pricePerCan !== undefined) {
    const price = Number(pricePerCan);
    if (Number.isNaN(price) || price <= 0) {
      errors.push('Price per can must be greater than zero');
    }
  }

  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    errors.push('Status must be ACTIVE or INACTIVE');
  }

  if (
    name === undefined &&
    phone === undefined &&
    pricePerCan === undefined &&
    status === undefined
  ) {
    errors.push('At least one field is required to update');
  }

  return errors;
}
