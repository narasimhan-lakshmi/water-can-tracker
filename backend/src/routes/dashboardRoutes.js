import { Router } from 'express';
import {
  getMonthlyConsumption,
  getMonthlyExpenses,
  getRecentDeliveries,
  getSummary,
  getVendorDistribution,
} from '../controllers/dashboardController.js';
import { authenticateUser } from '../middleware/authenticateUser.js';
import { authorizeRoles } from '../middleware/authorizeRoles.js';

const router = Router();

router.use(authenticateUser, authorizeRoles('ADMIN', 'SECURITY'));

router.get('/summary', getSummary);
router.get('/monthly-consumption', getMonthlyConsumption);
router.get('/monthly-expenses', getMonthlyExpenses);
router.get('/vendor-distribution', getVendorDistribution);
router.get('/recent-deliveries', getRecentDeliveries);

export default router;
