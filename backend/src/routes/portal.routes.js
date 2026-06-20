import { Router } from 'express';
import {
  portalProfile, portalDashboard, portalRecords, portalAppointments,
} from '../controllers/portal.controller.js';
import { authenticate } from '../middleware/auth.js';
import { requirePermission } from '../middleware/rbac.js';
import { PERMISSIONS as P } from '../config/permissions.js';

const router = Router();
router.use(authenticate, requirePermission(P.PORTAL_VIEW));

router.get('/dashboard', portalDashboard);
router.get('/profile', portalProfile);
router.get('/records', portalRecords);
router.get('/appointments', portalAppointments);

export default router;
