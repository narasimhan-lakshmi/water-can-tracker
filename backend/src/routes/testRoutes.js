import { Router } from 'express';
import { adminTest } from '../controllers/testController.js';
import { authenticateUser } from '../middleware/authenticateUser.js';
import { authorizeRoles } from '../middleware/authorizeRoles.js';

const router = Router();

router.get(
  '/admin',
  authenticateUser,
  authorizeRoles('ADMIN'),
  adminTest
);

export default router;
