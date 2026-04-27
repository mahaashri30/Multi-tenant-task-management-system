import { UserRepository, OrganizationRepository, AuditLogRepository } from '../repositories/index.js';
import { hashPassword, verifyPassword } from '../utils/password.js';
import { generateToken } from '../utils/jwt.js';

/**
 * Generate a unique slug from organization name
 */
const generateSlug = (name) => {
  return name
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .substring(0, 30);
};

export class AuthService {
  /**
   * Register new user and organization
   */
  static async register({ email, password, name, organizationName }) {
    // Check if user already exists
    const existingUser = await UserRepository.findByEmail(email);
    if (existingUser) {
      throw { status: 409, message: 'Email already registered' };
    }

    // Create organization
    let slug = generateSlug(organizationName);
    let counter = 1;
    while (await OrganizationRepository.findBySlug(slug)) {
      slug = `${generateSlug(organizationName)}-${counter}`;
      counter++;
    }

    const org = await OrganizationRepository.create({
      name: organizationName,
      slug,
    });

    // Create user as MEMBER of organization
    const passwordHash = await hashPassword(password);
    const user = await UserRepository.create({
      email,
      name,
      passwordHash,
      role: 'MEMBER',
      organizationId: org.id,
    });

    // Log the user creation
    await AuditLogRepository.create({
      organizationId: org.id,
      actorUserId: user.id,
      action: 'USER_CREATED',
      entityType: 'User',
      entityId: user.id,
      newData: { email: user.email, role: user.role },
    });

    // Generate token
    const token = generateToken(user.id, org.id, user.role);

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        organizationId: org.id,
      },
      token,
    };
  }

  /**
   * Login existing user
   */
  static async login({ email, password }) {
    const user = await UserRepository.findByEmail(email);
    if (!user) {
      throw { status: 401, message: 'Invalid credentials' };
    }

    const isPasswordValid = await verifyPassword(password, user.passwordHash);
    if (!isPasswordValid) {
      throw { status: 401, message: 'Invalid credentials' };
    }

    // Log successful login
    await AuditLogRepository.create({
      organizationId: user.organizationId,
      actorUserId: user.id,
      action: 'LOGIN_SUCCESS',
      entityType: 'User',
      entityId: user.id,
    });

    // Generate token
    const token = generateToken(user.id, user.organizationId, user.role);

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        organizationId: user.organizationId,
      },
      token,
    };
  }

  /**
   * Get current user info
   */
  static async getCurrentUser(userId) {
    const user = await UserRepository.findById(userId);
    if (!user) {
      throw { status: 404, message: 'User not found' };
    }

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      organizationId: user.organizationId,
    };
  }
}
