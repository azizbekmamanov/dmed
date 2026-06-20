import { Router } from 'express';
import { listDiagnoses, createDiagnosis, updateDiagnosis } from '../controllers/diagnosis.controller.js';
import { authenticate } from '../middleware/auth.js';
import { requirePermission } from '../middleware/rbac.js';
import { validate } from '../middleware/validate.js';
import { createDiagnosisSchema, updateDiagnosisSchema } from '../utils/validators.js';
import { PERMISSIONS as P } from '../config/permissions.js';

const router = Router();
router.use(authenticate);

router.get('/', requirePermission(P.DIAGNOSIS_VIEW), listDiagnoses);
router.post('/', requirePermission(P.DIAGNOSIS_CREATE), validate(createDiagnosisSchema), createDiagnosis);
router.patch('/:id', requirePermission(P.DIAGNOSIS_UPDATE), validate(updateDiagnosisSchema), updateDiagnosis);

export default router;
