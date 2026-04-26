import express from 'express';
import { UserController } from '../controllers/user.controller.js';
import { authenticate, requireRole, attachTenantContext } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validation.middleware.js';
import { createUserSchema, updateUserRoleSchema } from '../validators/auth.validator.js';

const router = express.Router();

// All routes require authentication and tenant context
router.use(authenticate);
router.use(attachTenantContext);

router.get('/', UserController.getUsers);
router.post('/', validate(createUserSchema), UserController.createUser);
router.patch('/:id/role', validate(updateUserRoleSchema), UserController.updateUserRole);

export default router;
