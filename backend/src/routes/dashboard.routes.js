import { Router } from 'express';
import { adminDashboard, clinicianDashboard, receptionDashboard } from '../controllers/dashboard.controller.js';
import { authenticate } from '../middleware/auth.js';
import { requirePermission } from '../middleware/rbac.js';
import { PERMISSIONS as P } from '../config/permissions.js';

const router = Router();
router.use(authenticate);

router.get('/admin', requirePermission(P.DASH_ADMIN), adminDashboard);
router.get('/clinician', requirePermission(P.DASH_CLINICIAN), clinicianDashboard);
router.get('/reception', requirePermission(P.DASH_RECEPTION), receptionDashboard);

export default router;
