import { Router } from 'express';
import multer from 'multer';
import { authenticate } from '../middleware/auth.js';
import { register, login, getProfile } from '../controllers/authController.js';
import { getApiaries, getApiary, createApiary, updateApiary, deleteApiary } from '../controllers/apiaryController.js';
import { getHives, getHive, createHive, updateHive, deleteHive } from '../controllers/hiveController.js';
import { getDevices, getDevice, createDevice, updateDevice, deleteDevice } from '../controllers/deviceController.js';
import { importCsv, getReadings, getLatestReading, getDashboardData } from '../controllers/telemetryController.js';
import { getAlertRules, createAlertRule, updateAlertRule, deleteAlertRule, getAlerts, acknowledgeAlert } from '../controllers/alertController.js';
import { getInterventions, createIntervention, updateIntervention, deleteIntervention } from '../controllers/interventionController.js';

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

// === AUTH (public) ===
router.post('/auth/register', register);
router.post('/auth/login', login);

// === AUTH (protected) ===
router.get('/auth/profile', authenticate, getProfile);

// === APIARIES ===
router.get('/apiaries', authenticate, getApiaries);
router.get('/apiaries/:id', authenticate, getApiary);
router.post('/apiaries', authenticate, createApiary);
router.put('/apiaries/:id', authenticate, updateApiary);
router.delete('/apiaries/:id', authenticate, deleteApiary);

// === HIVES ===
router.get('/hives', authenticate, getHives);
router.get('/hives/:id', authenticate, getHive);
router.post('/hives', authenticate, createHive);
router.put('/hives/:id', authenticate, updateHive);
router.delete('/hives/:id', authenticate, deleteHive);

// === DEVICES ===
router.get('/devices', authenticate, getDevices);
router.get('/devices/:id', authenticate, getDevice);
router.post('/devices', authenticate, createDevice);
router.put('/devices/:id', authenticate, updateDevice);
router.delete('/devices/:id', authenticate, deleteDevice);

// === TELEMETRY ===
router.post('/telemetry/import', authenticate, upload.single('file'), importCsv);
router.get('/telemetry/readings', authenticate, getReadings);
router.get('/telemetry/hives/:hiveId/latest', authenticate, getLatestReading);
router.get('/telemetry/dashboard', authenticate, getDashboardData);

// === ALERT RULES ===
router.get('/alert-rules', authenticate, getAlertRules);
router.post('/alert-rules', authenticate, createAlertRule);
router.put('/alert-rules/:id', authenticate, updateAlertRule);
router.delete('/alert-rules/:id', authenticate, deleteAlertRule);

// === ALERTS ===
router.get('/alerts', authenticate, getAlerts);
router.patch('/alerts/:id/acknowledge', authenticate, acknowledgeAlert);

// === INTERVENTIONS ===
router.get('/interventions', authenticate, getInterventions);
router.post('/interventions', authenticate, createIntervention);
router.put('/interventions/:id', authenticate, updateIntervention);
router.delete('/interventions/:id', authenticate, deleteIntervention);

export default router;
