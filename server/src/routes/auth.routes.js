import express from 'express';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { validateRequest, registerSchema, loginSchema, refreshSchema } from '../validators/auth.validator.js';
import * as authController from '../controllers/auth.controller.js';

const router = express.Router();

router.post('/register', validateRequest(registerSchema), authController.register);
router.post('/login', validateRequest(loginSchema), authController.login);
router.post('/refresh', validateRequest(refreshSchema), authController.refresh);
router.post('/logout', authMiddleware, authController.logout);
router.get('/me', authMiddleware, authController.getMe);

export default router;
