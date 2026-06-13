import * as vendorService from '../services/vendorService.js';
import {
  validateCreateVendorInput,
  validateUpdateVendorInput,
} from '../utils/vendorValidation.js';

export async function createVendor(req, res, next) {
  try {
    const errors = validateCreateVendorInput(req.body);

    if (errors.length > 0) {
      return res.status(400).json({ message: errors.join(', ') });
    }

    const result = await vendorService.createVendor(req.body);
    return res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export async function getVendors(req, res, next) {
  try {
    const { page, limit, search, status } = req.query;
    const result = await vendorService.getVendors({ page, limit, search, status });
    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function getVendorById(req, res, next) {
  try {
    const vendor = await vendorService.getVendorById(req.params.id);
    return res.status(200).json(vendor);
  } catch (error) {
    next(error);
  }
}

export async function updateVendor(req, res, next) {
  try {
    const errors = validateUpdateVendorInput(req.body);

    if (errors.length > 0) {
      return res.status(400).json({ message: errors.join(', ') });
    }

    const result = await vendorService.updateVendor(req.params.id, req.body);
    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function deleteVendor(req, res, next) {
  try {
    const result = await vendorService.deactivateVendor(req.params.id);
    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}
