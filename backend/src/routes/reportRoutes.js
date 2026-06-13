import { Router } from 'express';
import {
  exportMonthlyExcel,
  exportMonthlyPdf,
  getMonthlyReport,
} from '../controllers/reportController.js';
import { authenticateUser } from '../middleware/authenticateUser.js';
import { authorizeRoles } from '../middleware/authorizeRoles.js';

const router = Router();

router.use(authenticateUser, authorizeRoles('ADMIN', 'SECURITY'));

router.get('/monthly', getMonthlyReport);
router.get('/monthly/export/excel', exportMonthlyExcel);
router.get('/monthly/export/pdf', exportMonthlyPdf);

export default router;
