import { AuditLogRepository } from '../repositories/index.js';

export class AuditLogService {
  /**
   * Get all audit logs for an organization
   */
  static async getOrganizationAuditLogs(organizationId, limit = 50, offset = 0) {
    const logs = await AuditLogRepository.findManyByOrg(organizationId, limit, offset);
    const total = await AuditLogRepository.countByOrg(organizationId);

    return {
      logs: logs.map(log => this._formatLog(log)),
      total,
      limit,
      offset,
    };
  }

  /**
   * Get audit logs for a specific task
   */
  static async getTaskAuditLogs(taskId, organizationId) {
    const logs = await AuditLogRepository.findManyByTask(taskId, organizationId);
    return logs.map(log => this._formatLog(log));
  }

  /**
   * Format audit log for API response
   */
  static _formatLog(log) {
    return {
      id: log.id,
      organizationId: log.organizationId,
      taskId: log.taskId,
      actorUser: {
        id: log.actorUser.id,
        name: log.actorUser.name,
        email: log.actorUser.email,
      },
      action: log.action,
      entityType: log.entityType,
      entityId: log.entityId,
      oldData: log.oldData,
      newData: log.newData,
      createdAt: log.createdAt,
    };
  }
}
