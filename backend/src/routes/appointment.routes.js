import { Router } from 'express';
import {
  listAppointments, getQueue, createAppointment, updateAppointmentStatus,
} from '../controllers/appointment.controller.js';
import { authenticate } from '../middleware/auth.js';
import { requirePermission } from '../middleware/rbac.js';
import { validate } from '../middleware/validate.js';
import { createAppointmentSchema, appointmentStatusSchema } from '../utils/validators.js';
import { PERMISSIONS as P } from '../config/permissions.js';

const router = Router();
router.use(authenticate);

router.get('/', requirePermission(P.APPOINTMENT_VIEW), listAppointments);
router.get('/queue', requirePermission(P.APPOINTMENT_VIEW), getQueue);
router.post('/', requirePermission(P.APPOINTMENT_MANAGE), validate(createAppointmentSchema), createAppointment);
router.patch('/:id/status', requirePermission(P.APPOINTMENT_VIEW), validate(appointmentStatusSchema), updateAppointmentStatus);

export default router;
