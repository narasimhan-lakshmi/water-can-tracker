import { Router } from 'express';
import {
  createDelivery,
  deleteDelivery,
  getDeliveries,
  getDeliveryById,
} from '../controllers/deliveryController.js';
import { authenticateUser } from '../middleware/authenticateUser.js';
import { authorizeRoles } from '../middleware/authorizeRoles.js';

const router = Router();

router.use(authenticateUser);

router.get('/', authorizeRoles('ADMIN', 'SECURITY'), getDeliveries);
router.get('/:id', authorizeRoles('ADMIN', 'SECURITY'), getDeliveryById);
router.post('/', authorizeRoles('ADMIN', 'SECURITY'), createDelivery);
router.delete('/:id', authorizeRoles('ADMIN'), deleteDelivery);

export default router;
