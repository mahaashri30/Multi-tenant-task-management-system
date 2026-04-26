import express from 'express';
import { TaskController } from '../controllers/task.controller.js';
import { authenticate, attachTenantContext } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validation.middleware.js';
import { createTaskSchema, updateTaskSchema } from '../validators/task.validator.js';

const router = express.Router();

// All routes require authentication and tenant context
router.use(authenticate);
router.use(attachTenantContext);

router.get('/', TaskController.getTasks);
router.post('/', validate(createTaskSchema), TaskController.createTask);
router.get('/:id', TaskController.getTask);
router.patch('/:id', validate(updateTaskSchema), TaskController.updateTask);
router.delete('/:id', TaskController.deleteTask);

export default router;
