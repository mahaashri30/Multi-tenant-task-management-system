import express from 'express';
import { AuditLogController } from '../controllers/audit-log.controller.js';
import { authenticate, attachTenantContext } from '../middlewares/auth.middleware.js';

const router = express.Router();

// All routes require authentication and tenant context
router.use(authenticate);
router.use(attachTenantContext);

router.get('/', AuditLogController.getAuditLogs);
router.get('/tasks/:taskId', AuditLogController.getTaskAuditLogs);

export default router;
