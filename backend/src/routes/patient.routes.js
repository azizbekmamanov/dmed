import { Router } from 'express';
import {
  listPatients, getPatient, getPatientTimeline,
  createPatient, updatePatient, deletePatient,
} from '../controllers/patient.controller.js';
import { authenticate } from '../middleware/auth.js';
import { requirePermission } from '../middleware/rbac.js';
import { validate } from '../middleware/validate.js';
import { createPatientSchema, updatePatientSchema } from '../utils/validators.js';
import { PERMISSIONS as P } from '../config/permissions.js';

const router = Router();
router.use(authenticate);

router.get('/', requirePermission(P.PATIENT_VIEW), listPatients);
router.get('/:id', requirePermission(P.PATIENT_VIEW), getPatient);
router.get('/:id/timeline', requirePermission(P.PATIENT_VIEW), getPatientTimeline);
router.post('/', requirePermission(P.PATIENT_CREATE), validate(createPatientSchema), createPatient);
router.patch('/:id', requirePermission(P.PATIENT_UPDATE), validate(updatePatientSchema), updatePatient);
router.delete('/:id', requirePermission(P.PATIENT_DELETE), deletePatient);

export default router;
