import { Router } from 'express';
import { listAudit } from '../controllers/audit.controller.js';
import { authenticate } from '../middleware/auth.js';
import { requirePermission } from '../middleware/rbac.js';
import { PERMISSIONS as P } from '../config/permissions.js';

const router = Router();
router.use(authenticate);

router.get('/', requirePermission(P.AUDIT_VIEW), listAudit);

export default router;
