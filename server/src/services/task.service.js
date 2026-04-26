import { TaskRepository, AuditLogRepository } from '../repositories/index.js';

export class TaskService {
  /**
   * Get all tasks for an organization with filters
   */
  static async getOrganizationTasks(organizationId, filters = {}) {
    const tasks = await TaskRepository.findManyByOrg(organizationId, filters);
    const total = await TaskRepository.countByOrg(organizationId, filters);

    return {
      tasks: tasks.map(t => this._formatTask(t)),
      total,
      limit: filters.limit || 50,
      offset: filters.offset || 0,
    };
  }

  /**
   * Get single task
   */
  static async getTask(taskId, organizationId) {
    const task = await TaskRepository.findByIdAndOrg(taskId, organizationId);
    if (!task) {
      throw { status: 404, message: 'Task not found' };
    }
    return this._formatTask(task);
  }

  /**
   * Create task
   */
  static async createTask(organizationId, taskData, userId) {
    const task = await TaskRepository.create({
      title: taskData.title,
      description: taskData.description || null,
      priority: taskData.priority || 'MEDIUM',
      status: 'TODO',
      dueDate: taskData.dueDate ? new Date(taskData.dueDate) : null,
      assignedToId: taskData.assignedToId || null,
      organizationId,
      createdById: userId,
    });

    // Log task creation
    await AuditLogRepository.create({
      organizationId,
      taskId: task.id,
      actorUserId: userId,
      action: 'TASK_CREATED',
      entityType: 'Task',
      entityId: task.id,
      newData: {
        title: task.title,
        priority: task.priority,
        assignedToId: task.assignedToId,
      },
    });

    return this._formatTask(task);
  }

  /**
   * Update task
   * ADMIN can update any task
   * MEMBER can only update own created tasks or tasks assigned to them
   */
  static async updateTask(taskId, organizationId, updateData, userId, userRole) {
    const task = await TaskRepository.findByIdAndOrg(taskId, organizationId);
    if (!task) {
      throw { status: 404, message: 'Task not found' };
    }

    // RBAC check
    if (userRole !== 'ADMIN' && task.createdById !== userId) {
      throw { status: 403, message: 'Forbidden: cannot edit this task' };
    }

    const oldData = {
      title: task.title,
      status: task.status,
      priority: task.priority,
      assignedToId: task.assignedToId,
    };

    const updatedTask = await TaskRepository.update(taskId, organizationId, {
      title: updateData.title !== undefined ? updateData.title : task.title,
      description: updateData.description !== undefined ? updateData.description : task.description,
      status: updateData.status !== undefined ? updateData.status : task.status,
      priority: updateData.priority !== undefined ? updateData.priority : task.priority,
      dueDate: updateData.dueDate !== undefined ? new Date(updateData.dueDate) : task.dueDate,
      assignedToId: updateData.assignedToId !== undefined ? updateData.assignedToId : task.assignedToId,
    });

    // Log task update
    const newData = {
      title: updatedTask.title,
      status: updatedTask.status,
      priority: updatedTask.priority,
      assignedToId: updatedTask.assignedToId,
    };

    await AuditLogRepository.create({
      organizationId,
      taskId,
      actorUserId: userId,
      action: 'TASK_UPDATED',
      entityType: 'Task',
      entityId: taskId,
      oldData,
      newData,
    });

    return this._formatTask(updatedTask);
  }

  /**
   * Delete task
   * ADMIN can delete any task
   * MEMBER can only delete own created tasks
   */
  static async deleteTask(taskId, organizationId, userId, userRole) {
    const task = await TaskRepository.findByIdAndOrg(taskId, organizationId);
    if (!task) {
      throw { status: 404, message: 'Task not found' };
    }

    // RBAC check
    if (userRole !== 'ADMIN' && task.createdById !== userId) {
      throw { status: 403, message: 'Forbidden: cannot delete this task' };
    }

    await TaskRepository.delete(taskId, organizationId);

    // Log task deletion
    await AuditLogRepository.create({
      organizationId,
      taskId,
      actorUserId: userId,
      action: 'TASK_DELETED',
      entityType: 'Task',
      entityId: taskId,
      oldData: {
        title: task.title,
        status: task.status,
        priority: task.priority,
      },
    });
  }

  /**
   * Format task for API response
   */
  static _formatTask(task) {
    return {
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate,
      organizationId: task.organizationId,
      createdBy: {
        id: task.createdBy.id,
        name: task.createdBy.name,
      },
      assignedTo: task.assignedTo ? {
        id: task.assignedTo.id,
        name: task.assignedTo.name,
      } : null,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
    };
  }
}
