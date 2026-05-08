import express from 'express';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { isAdmin } from '../middlewares/role.middleware.js';
import { validateRequest, validateUUID, createProjectSchema, updateProjectSchema, addMemberSchema } from '../validators/project.validator.js';
import * as projectController from '../controllers/project.controller.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/', projectController.list);
router.post('/', isAdmin, validateRequest(createProjectSchema), projectController.create);

router.get('/:id', validateUUID('id'), projectController.getDetail);
router.put('/:id', validateUUID('id'), isAdmin, validateRequest(updateProjectSchema), projectController.update);
router.delete('/:id', validateUUID('id'), isAdmin, projectController.remove);

router.post('/:id/members', validateUUID('id'), isAdmin, validateRequest(addMemberSchema), projectController.addMember);
router.delete('/:id/members/:userId', validateUUID('id'), validateUUID('userId'), isAdmin, projectController.removeMember);

export default router;
