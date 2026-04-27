import { UserService } from '../services/user.service.js';

export class UserController {
  static async getUsers(req, res, next) {
    try {
      const limit = parseInt(req.query.limit) || 50;
      const offset = parseInt(req.query.offset) || 0;
      
      const result = await UserService.getOrganizationUsers(
        req.user.organizationId,
        limit,
        offset
      );
      
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  static async createUser(req, res, next) {
    try {
      // Only ADMIN can create users
      if (req.user.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Forbidden: only admins can create users' });
      }

      const user = await UserService.createUser(
        req.user.organizationId,
        req.body,
        req.user.id
      );

      res.status(201).json(user);
    } catch (error) {
      next(error);
    }
  }

  static async updateUserRole(req, res, next) {
    try {
      // Only ADMIN can change roles
      if (req.user.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Forbidden: only admins can change user roles' });
      }

      const user = await UserService.updateUserRole(
        req.user.organizationId,
        req.params.id,
        req.body.role,
        req.user.id
      );

      res.json(user);
    } catch (error) {
      next(error);
    }
  }
}
