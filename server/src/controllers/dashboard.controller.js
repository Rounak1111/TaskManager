import { getDashboardStats, getTaskStats } from '../services/dashboard.service.js';
import { sendSuccess, sendError } from '../utils/response.utils.js';
import { logger } from '../utils/logger.js';

export async function getStats(req, res) {
  try {
    const stats = await getDashboardStats(req.userId, req.userRole);
    sendSuccess(res, stats, 'Dashboard stats retrieved');
  } catch (error) {
    logger.error('Get dashboard stats error', error);
    sendError(res, 'INTERNAL_ERROR', 'Internal server error', 500);
  }
}

export async function getTaskBreakdown(req, res) {
  try {
    const stats = await getTaskStats(req.userId, req.userRole);
    sendSuccess(res, stats, 'Task stats retrieved');
  } catch (error) {
    logger.error('Get task stats error', error);
    sendError(res, 'INTERNAL_ERROR', 'Internal server error', 500);
  }
}
