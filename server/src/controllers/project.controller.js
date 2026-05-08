import {
  createProject,
  getProjectList,
  getProjectDetail,
  updateProject,
  deleteProject,
  addProjectMember,
  removeProjectMember,
} from '../services/project.service.js';
import { sendSuccess, sendError } from '../utils/response.utils.js';
import { logger } from '../utils/logger.js';

export async function create(req, res) {
  try {
    const project = await createProject(req.validatedData, req.userId);
    sendSuccess(res, project, 'Project created successfully', 201);
  } catch (error) {
    logger.error('Create project error', error);
    if (error.statusCode) {
      sendError(res, error.code, error.message, error.statusCode);
    } else {
      sendError(res, 'INTERNAL_ERROR', 'Internal server error', 500);
    }
  }
}

export async function list(req, res) {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const result = await getProjectList(req.userId, req.userRole, page, limit);
    sendSuccess(res, result.projects, 'Projects retrieved', 200, {
      page: result.page,
      limit: result.limit,
      total: result.total,
    });
  } catch (error) {
    logger.error('List projects error', error);
    sendError(res, 'INTERNAL_ERROR', 'Internal server error', 500);
  }
}

export async function getDetail(req, res) {
  try {
    const project = await getProjectDetail(req.params.id, req.userId, req.userRole);
    sendSuccess(res, project);
  } catch (error) {
    logger.error('Get project detail error', error);
    if (error.statusCode) {
      sendError(res, error.code, error.message, error.statusCode);
    } else {
      sendError(res, 'INTERNAL_ERROR', 'Internal server error', 500);
    }
  }
}

export async function update(req, res) {
  try {
    const project = await updateProject(req.params.id, req.validatedData, req.userId, req.userRole);
    sendSuccess(res, project, 'Project updated');
  } catch (error) {
    logger.error('Update project error', error);
    if (error.statusCode) {
      sendError(res, error.code, error.message, error.statusCode);
    } else {
      sendError(res, 'INTERNAL_ERROR', 'Internal server error', 500);
    }
  }
}

export async function remove(req, res) {
  try {
    await deleteProject(req.params.id, req.userId, req.userRole);
    sendSuccess(res, null, 'Project deleted');
  } catch (error) {
    logger.error('Delete project error', error);
    if (error.statusCode) {
      sendError(res, error.code, error.message, error.statusCode);
    } else {
      sendError(res, 'INTERNAL_ERROR', 'Internal server error', 500);
    }
  }
}

export async function addMember(req, res) {
  try {
    const member = await addProjectMember(req.params.id, req.validatedData.email, req.userId, req.userRole);
    sendSuccess(res, member, 'Member added', 201);
  } catch (error) {
    logger.error('Add member error', error);
    if (error.statusCode) {
      sendError(res, error.code, error.message, error.statusCode);
    } else {
      sendError(res, 'INTERNAL_ERROR', 'Internal server error', 500);
    }
  }
}

export async function removeMember(req, res) {
  try {
    await removeProjectMember(req.params.id, req.params.userId, req.userId, req.userRole);
    sendSuccess(res, null, 'Member removed');
  } catch (error) {
    logger.error('Remove member error', error);
    if (error.statusCode) {
      sendError(res, error.code, error.message, error.statusCode);
    } else {
      sendError(res, 'INTERNAL_ERROR', 'Internal server error', 500);
    }
  }
}
