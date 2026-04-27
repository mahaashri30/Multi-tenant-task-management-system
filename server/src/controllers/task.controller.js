import { TaskService } from '../services/task.service.js';

export class TaskController {
  static async getTasks(req, res, next) {
    try {
      const filters = {
        status: req.query.status,
        priority: req.query.priority,
        assignedToId: req.query.assignedToId,
        search: req.query.search,
        limit: parseInt(req.query.limit) || 50,
        offset: parseInt(req.query.offset) || 0,
      };

      const result = await TaskService.getOrganizationTasks(
        req.user.organizationId,
        filters
      );

      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  static async getTask(req, res, next) {
    try {
      const task = await TaskService.getTask(
        req.params.id,
        req.user.organizationId
      );

      res.json(task);
    } catch (error) {
      next(error);
    }
  }

  static async createTask(req, res, next) {
    try {
      const task = await TaskService.createTask(
        req.user.organizationId,
        req.body,
        req.user.id
      );

      res.status(201).json(task);
    } catch (error) {
      next(error);
    }
  }

  static async updateTask(req, res, next) {
    try {
      const task = await TaskService.updateTask(
        req.params.id,
        req.user.organizationId,
        req.body,
        req.user.id,
        req.user.role
      );

      res.json(task);
    } catch (error) {
      next(error);
    }
  }

  static async deleteTask(req, res, next) {
    try {
      await TaskService.deleteTask(
        req.params.id,
        req.user.organizationId,
        req.user.id,
        req.user.role
      );

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
}
