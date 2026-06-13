import * as deliveryService from '../services/deliveryService.js';
import { validateCreateDeliveryInput } from '../utils/deliveryValidation.js';

export async function createDelivery(req, res, next) {
  try {
    const errors = validateCreateDeliveryInput(req.body);

    if (errors.length > 0) {
      return res.status(400).json({ message: errors.join(', ') });
    }

    const result = await deliveryService.createDelivery({
      ...req.body,
      createdBy: req.user.id,
    });

    return res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export async function getDeliveries(req, res, next) {
  try {
    const result = await deliveryService.getDeliveries(req.query);
    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function getDeliveryById(req, res, next) {
  try {
    const delivery = await deliveryService.getDeliveryById(req.params.id);
    return res.status(200).json(delivery);
  } catch (error) {
    next(error);
  }
}

export async function deleteDelivery(req, res, next) {
  try {
    const result = await deliveryService.deleteDelivery(req.params.id);
    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}
