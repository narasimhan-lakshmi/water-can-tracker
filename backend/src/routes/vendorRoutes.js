import { Router } from 'express';
import {
  createVendor,
  deleteVendor,
  getVendorById,
  getVendors,
  updateVendor,
} from '../controllers/vendorController.js';
import { authenticateUser } from '../middleware/authenticateUser.js';
import { authorizeRoles } from '../middleware/authorizeRoles.js';

const router = Router();

router.use(authenticateUser);

router.get('/', authorizeRoles('ADMIN', 'SECURITY'), getVendors);
router.get('/:id', authorizeRoles('ADMIN', 'SECURITY'), getVendorById);

router.post('/', authorizeRoles('ADMIN'), createVendor);
router.put('/:id', authorizeRoles('ADMIN'), updateVendor);
router.delete('/:id', authorizeRoles('ADMIN'), deleteVendor);

export default router;
