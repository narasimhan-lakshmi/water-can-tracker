import * as authService from '../services/authService.js';
import {
  validateRegisterInput,
  validateLoginInput,
} from '../utils/validation.js';

export async function register(req, res, next) {
  try {
    const errors = validateRegisterInput(req.body);

    if (errors.length > 0) {
      return res.status(400).json({ message: errors.join(', ') });
    }

    const result = await authService.registerUser(req.body);
    return res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const errors = validateLoginInput(req.body);

    if (errors.length > 0) {
      return res.status(400).json({ message: errors.join(', ') });
    }

    const result = await authService.loginUser(req.body);
    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}
