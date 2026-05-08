import express from 'express';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { isAdmin } from '../middlewares/role.middleware.js';
import { validateRequest, validateUUID, createTaskSchema, updateTaskSchema, updateTaskStatusSchema } from '../validators/task.validator.js';
import * as taskController from '../controllers/task.controller.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/projects/:id/tasks', validateUUID('id'), taskController.list);
router.post('/projects/:id/tasks', validateUUID('id'), validateRequest(createTaskSchema), taskController.create);

router.get('/tasks/:id', validateUUID('id'), taskController.getDetail);
router.put('/tasks/:id', validateUUID('id'), isAdmin, validateRequest(updateTaskSchema), taskController.update);
router.patch('/tasks/:id/status', validateUUID('id'), validateRequest(updateTaskStatusSchema), taskController.updateStatus);
router.delete('/tasks/:id', validateUUID('id'), isAdmin, taskController.remove);

export default router;
