import { Router } from 'express';
import authRoutes from './auth.routes.js';
import userRoutes from './user.routes.js';
import patientRoutes from './patient.routes.js';
import diagnosisRoutes from './diagnosis.routes.js';
import appointmentRoutes from './appointment.routes.js';
import dashboardRoutes from './dashboard.routes.js';
import auditRoutes from './audit.routes.js';
import portalRoutes from './portal.routes.js';

const router = Router();

router.get('/health', (_req, res) => res.json({ status: 'ok', service: 'dmed-api', time: new Date().toISOString() }));

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/patients', patientRoutes);
router.use('/diagnoses', diagnosisRoutes);
router.use('/appointments', appointmentRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/audit', auditRoutes);
router.use('/portal', portalRoutes);

export default router;
