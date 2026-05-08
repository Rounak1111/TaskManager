import {
  createTask,
  getProjectTasks,
  getTaskDetail,
  updateTask,
  updateTaskStatus,
  deleteTask,
} from '../services/task.service.js';
import { sendSuccess, sendError } from '../utils/response.utils.js';
import { logger } from '../utils/logger.js';

export async function create(req, res) {
  try {
    const task = await createTask(req.params.id, req.validatedData, req.userId, req.userRole);
    sendSuccess(res, task, 'Task created successfully', 201);
  } catch (error) {
    logger.error('Create task error', error);
    if (error.statusCode) {
      sendError(res, error.code, error.message, error.statusCode);
    } else {
      sendError(res, 'INTERNAL_ERROR', 'Internal server error', 500);
    }
  }
}

export async function list(req, res) {
  try {
    const filters = {
      status: req.query.status,
      priority: req.query.priority,
      assignee: req.query.assignee,
      overdue: req.query.overdue === 'true',
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 20,
      sortBy: req.query.sortBy || 'createdAt',
    };

    const result = await getProjectTasks(req.params.id, req.userId, req.userRole, filters);
    sendSuccess(res, result.tasks, 'Tasks retrieved', 200, {
      page: result.page,
      limit: result.limit,
      total: result.total,
    });
  } catch (error) {
    logger.error('List tasks error', error);
    if (error.statusCode) {
      sendError(res, error.code, error.message, error.statusCode);
    } else {
      sendError(res, 'INTERNAL_ERROR', 'Internal server error', 500);
    }
  }
}

export async function getDetail(req, res) {
  try {
    const task = await getTaskDetail(req.params.id, req.userId, req.userRole);
    sendSuccess(res, task);
  } catch (error) {
    logger.error('Get task detail error', error);
    if (error.statusCode) {
      sendError(res, error.code, error.message, error.statusCode);
    } else {
      sendError(res, 'INTERNAL_ERROR', 'Internal server error', 500);
    }
  }
}

export async function update(req, res) {
  try {
    const task = await updateTask(req.params.id, req.validatedData, req.userId, req.userRole);
    sendSuccess(res, task, 'Task updated');
  } catch (error) {
    logger.error('Update task error', error);
    if (error.statusCode) {
      sendError(res, error.code, error.message, error.statusCode);
    } else {
      sendError(res, 'INTERNAL_ERROR', 'Internal server error', 500);
    }
  }
}

export async function updateStatus(req, res) {
  try {
    const task = await updateTaskStatus(req.params.id, req.validatedData.status, req.userId, req.userRole);
    sendSuccess(res, task, 'Status updated');
  } catch (error) {
    logger.error('Update status error', error);
    if (error.statusCode) {
      sendError(res, error.code, error.message, error.statusCode);
    } else {
      sendError(res, 'INTERNAL_ERROR', 'Internal server error', 500);
    }
  }
}

export async function remove(req, res) {
  try {
    await deleteTask(req.params.id, req.userId, req.userRole);
    sendSuccess(res, null, 'Task deleted');
  } catch (error) {
    logger.error('Delete task error', error);
    if (error.statusCode) {
      sendError(res, error.code, error.message, error.statusCode);
    } else {
      sendError(res, 'INTERNAL_ERROR', 'Internal server error', 500);
    }
  }
}
