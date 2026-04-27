import { AuditLogService } from '../services/audit-log.service.js';

export class AuditLogController {
  static async getAuditLogs(req, res, next) {
    try {
      const limit = parseInt(req.query.limit) || 50;
      const offset = parseInt(req.query.offset) || 0;

      const result = await AuditLogService.getOrganizationAuditLogs(
        req.user.organizationId,
        limit,
        offset
      );

      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  static async getTaskAuditLogs(req, res, next) {
    try {
      const logs = await AuditLogService.getTaskAuditLogs(
        req.params.taskId,
        req.user.organizationId
      );

      res.json({ logs });
    } catch (error) {
      next(error);
    }
  }
}
