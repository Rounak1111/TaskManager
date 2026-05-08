import express from 'express';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import * as dashboardController from '../controllers/dashboard.controller.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/', dashboardController.getStats);
router.get('/stats', dashboardController.getTaskBreakdown);

export default router;
