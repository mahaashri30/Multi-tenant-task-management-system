import bcryptjs from 'bcryptjs';

const SALT_ROUNDS = 10;

/**
 * Hash a password
 */
export const hashPassword = async (password) => {
  return bcryptjs.hash(password, SALT_ROUNDS);
};

/**
 * Verify a password against its hash
 */
export const verifyPassword = async (password, hash) => {
  return bcryptjs.compare(password, hash);
};
