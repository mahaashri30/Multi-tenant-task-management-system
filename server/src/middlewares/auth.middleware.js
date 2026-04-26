import jwt from 'jsonwebtoken';
import { config } from '../config/index.js';

/**
 * Authenticate JWT token and extract user info
 * Sets req.user with id, organizationId, and role
 */
export const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Missing or invalid authorization header' });
    }

    const token = authHeader.slice(7);
    const decoded = jwt.verify(token, config.jwtSecret);

    req.user = {
      id: decoded.sub,
      organizationId: decoded.organizationId,
      role: decoded.role,
    };

    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
};

/**
 * Require specific roles
 * Usage: requireRole('ADMIN') or requireRole('ADMIN', 'MEMBER')
 */
export const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden: insufficient permissions' });
    }

    next();
  };
};

/**
 * Ensure organizationId is present in request context
 */
export const attachTenantContext = (req, res, next) => {
  if (!req.user || !req.user.organizationId) {
    return res.status(400).json({ error: 'Organization context missing' });
  }
  
  // Attach organizationId to res.locals for easy access in controllers
  res.locals.organizationId = req.user.organizationId;
  next();
};
