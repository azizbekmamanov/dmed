import { Router } from 'express';
import {
  listUsers, listClinicians, createUser, updateUser, toggleUserActive,
} from '../controllers/user.controller.js';
import { authenticate } from '../middleware/auth.js';
import { requirePermission } from '../middleware/rbac.js';
import { validate } from '../middleware/validate.js';
import { createUserSchema, updateUserSchema } from '../utils/validators.js';
import { PERMISSIONS as P } from '../config/permissions.js';

const router = Router();
router.use(authenticate);

// Only staff who book appointments may read the clinician roster.
router.get('/clinicians', requirePermission(P.APPOINTMENT_MANAGE), listClinicians);

// User administration is admin-only.
router.get('/', requirePermission(P.USER_MANAGE), listUsers);
router.post('/', requirePermission(P.USER_MANAGE), validate(createUserSchema), createUser);
router.patch('/:id', requirePermission(P.USER_MANAGE), validate(updateUserSchema), updateUser);
router.patch('/:id/toggle', requirePermission(P.USER_MANAGE), toggleUserActive);

export default router;
