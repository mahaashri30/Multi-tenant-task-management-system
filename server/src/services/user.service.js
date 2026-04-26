import { UserRepository, AuditLogRepository } from '../repositories/index.js';

export class UserService {
  /**
   * Get all users in an organization
   */
  static async getOrganizationUsers(organizationId, limit = 50, offset = 0) {
    const users = await UserRepository.findManyByOrg(organizationId, limit, offset);
    return users.map(u => ({
      id: u.id,
      email: u.email,
      name: u.name,
      role: u.role,
      createdAt: u.createdAt,
    }));
  }

  /**
   * Create new user in organization (admin only)
   */
  static async createUser(organizationId, { email, name, password }, actorId) {
    // Check if user already exists
    const existingUser = await UserRepository.findByEmail(email);
    if (existingUser) {
      throw { status: 409, message: 'Email already registered' };
    }

    const { hashPassword } = await import('../utils/password.js');
    const passwordHash = await hashPassword(password);

    const user = await UserRepository.create({
      email,
      name,
      passwordHash,
      role: 'MEMBER',
      organizationId,
    });

    // Log user creation
    await AuditLogRepository.create({
      organizationId,
      actorUserId: actorId,
      action: 'USER_CREATED',
      entityType: 'User',
      entityId: user.id,
      newData: { email: user.email, role: user.role },
    });

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    };
  }

  /**
   * Update user role (admin only)
   */
  static async updateUserRole(organizationId, userId, newRole, actorId) {
    // Can't change your own role
    if (userId === actorId) {
      throw { status: 400, message: 'Cannot change your own role' };
    }

    // Verify user belongs to organization
    const user = await UserRepository.findByIdAndOrg(userId, organizationId);
    if (!user) {
      throw { status: 404, message: 'User not found' };
    }

    const oldRole = user.role;
    const updatedUser = await UserRepository.updateRole(userId, organizationId, newRole);

    // Log role change
    await AuditLogRepository.create({
      organizationId,
      actorUserId: actorId,
      action: 'USER_ROLE_CHANGED',
      entityType: 'User',
      entityId: userId,
      oldData: { role: oldRole },
      newData: { role: newRole },
    });

    return {
      id: updatedUser.id,
      email: updatedUser.email,
      name: updatedUser.name,
      role: updatedUser.role,
    };
  }
}
