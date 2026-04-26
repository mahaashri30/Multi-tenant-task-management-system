import prisma from '../utils/prisma.js';

export class UserRepository {
  static async findById(id) {
    return prisma.user.findUnique({ where: { id } });
  }

  static async findByEmail(email) {
    return prisma.user.findUnique({ where: { email } });
  }

  static async findByIdAndOrg(id, organizationId) {
    return prisma.user.findFirst({
      where: { id, organizationId },
    });
  }

  static async findManyByOrg(organizationId, limit = 50, offset = 0) {
    return prisma.user.findMany({
      where: { organizationId },
      skip: offset,
      take: limit,
    });
  }

  static async create(data) {
    return prisma.user.create({ data });
  }

  static async updateRole(id, organizationId, role) {
    return prisma.user.update({
      where: { id },
      data: { role },
    });
  }
}

export class OrganizationRepository {
  static async findById(id) {
    return prisma.organization.findUnique({ where: { id } });
  }

  static async findBySlug(slug) {
    return prisma.organization.findUnique({ where: { slug } });
  }

  static async create(data) {
    return prisma.organization.create({ data });
  }
}

export class TaskRepository {
  static async findByIdAndOrg(taskId, organizationId) {
    return prisma.task.findFirst({
      where: { id: taskId, organizationId },
      include: {
        createdBy: true,
        assignedTo: true,
      },
    });
  }

  static async findManyByOrg(organizationId, filters = {}) {
    const where = { organizationId };

    if (filters.status) {
      where.status = filters.status;
    }
    if (filters.priority) {
      where.priority = filters.priority;
    }
    if (filters.assignedToId) {
      where.assignedToId = filters.assignedToId;
    }
    if (filters.search) {
      where.OR = [
        { title: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    return prisma.task.findMany({
      where,
      skip: filters.offset || 0,
      take: filters.limit || 50,
      include: {
        createdBy: true,
        assignedTo: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  static async countByOrg(organizationId, filters = {}) {
    const where = { organizationId };

    if (filters.status) {
      where.status = filters.status;
    }
    if (filters.priority) {
      where.priority = filters.priority;
    }
    if (filters.assignedToId) {
      where.assignedToId = filters.assignedToId;
    }
    if (filters.search) {
      where.OR = [
        { title: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    return prisma.task.count({ where });
  }

  static async create(data) {
    return prisma.task.create({
      data,
      include: {
        createdBy: true,
        assignedTo: true,
      },
    });
  }

  static async update(taskId, organizationId, data) {
    return prisma.task.update({
      where: { id: taskId },
      data,
      include: {
        createdBy: true,
        assignedTo: true,
      },
    });
  }

  static async delete(taskId, organizationId) {
    return prisma.task.delete({
      where: { id: taskId },
    });
  }
}

export class AuditLogRepository {
  static async create(data) {
    return prisma.auditLog.create({ data });
  }

  static async findManyByOrg(organizationId, limit = 50, offset = 0) {
    return prisma.auditLog.findMany({
      where: { organizationId },
      skip: offset,
      take: limit,
      include: {
        actorUser: true,
        task: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  static async findManyByTask(taskId, organizationId) {
    return prisma.auditLog.findMany({
      where: { taskId, organizationId },
      include: {
        actorUser: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  static async countByOrg(organizationId) {
    return prisma.auditLog.count({
      where: { organizationId },
    });
  }
}
