import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger.js';

const prisma = new PrismaClient();

export async function createTask(projectId, taskData, userId, userRole) {
  const project = await prisma.project.findUnique({ where: { id: projectId } });

  if (!project) {
    const error = new Error('Project not found');
    error.code = 'NOT_FOUND';
    error.statusCode = 404;
    throw error;
  }

  const isMember = await checkProjectAccess(projectId, userId, userRole);
  if (!isMember) {
    const error = new Error('Access denied');
    error.code = 'FORBIDDEN';
    error.statusCode = 403;
    throw error;
  }

  if (taskData.due_date) {
    const dueDate = new Date(taskData.due_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (dueDate < today) {
      const error = new Error('Due date cannot be in the past');
      error.code = 'VALIDATION_ERROR';
      error.statusCode = 400;
      throw error;
    }
  }

  const task = await prisma.task.create({
    data: {
      title: taskData.title,
      description: taskData.description,
      project_id: projectId,
      assignee_id: taskData.assignee_id,
      created_by: userId,
      status: taskData.status || 'TODO',
      priority: taskData.priority || 'MEDIUM',
      due_date: taskData.due_date,
    },
    include: {
      assignee: { select: { id: true, name: true, email: true } },
      creator: { select: { id: true, name: true } },
    },
  });

  await prisma.activityLog.create({
    data: {
      user_id: userId,
      action: 'create',
      entity_type: 'Task',
      entity_id: task.id,
      metadata: { title: task.title, project_id: projectId },
    },
  });

  logger.info(`Task created: ${task.id}`);
  return task;
}

export async function getProjectTasks(projectId, userId, userRole, filters = {}) {
  const project = await prisma.project.findUnique({ where: { id: projectId } });

  if (!project) {
    const error = new Error('Project not found');
    error.code = 'NOT_FOUND';
    error.statusCode = 404;
    throw error;
  }

  const isMember = await checkProjectAccess(projectId, userId, userRole);
  if (!isMember) {
    const error = new Error('Access denied');
    error.code = 'FORBIDDEN';
    error.statusCode = 403;
    throw error;
  }

  const { status, priority, assignee, overdue, page = 1, limit = 20, sortBy = 'createdAt' } = filters;

  const where = {
    project_id: projectId,
    is_deleted: false,
  };

  if (status) where.status = status;
  if (priority) where.priority = priority;
  if (assignee) where.assignee_id = assignee;

  if (overdue) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    where.due_date = { lt: today };
    where.status = { not: 'DONE' };
  }

  const skip = (page - 1) * limit;
  const orderBy = {};
  orderBy[sortBy === 'priority' ? 'priority' : sortBy] = 'asc';

  const [tasks, total] = await Promise.all([
    prisma.task.findMany({
      where,
      include: {
        assignee: { select: { id: true, name: true, email: true } },
        creator: { select: { id: true, name: true } },
      },
      skip,
      take: limit,
      orderBy,
    }),
    prisma.task.count({ where }),
  ]);

  return {
    tasks,
    total,
    page,
    limit,
  };
}

export async function getTaskDetail(taskId, userId, userRole) {
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: {
      project: { select: { id: true, name: true } },
      assignee: { select: { id: true, name: true, email: true } },
      creator: { select: { id: true, name: true } },
    },
  });

  if (!task || task.is_deleted) {
    const error = new Error('Task not found');
    error.code = 'NOT_FOUND';
    error.statusCode = 404;
    throw error;
  }

  const hasAccess = await checkProjectAccess(task.project_id, userId, userRole);
  if (!hasAccess) {
    const error = new Error('Access denied');
    error.code = 'FORBIDDEN';
    error.statusCode = 403;
    throw error;
  }

  return task;
}

export async function updateTask(taskId, updateData, userId, userRole) {
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: { project: true },
  });

  if (!task || task.is_deleted) {
    const error = new Error('Task not found');
    error.code = 'NOT_FOUND';
    error.statusCode = 404;
    throw error;
  }

  const hasAccess = await checkProjectAccess(task.project_id, userId, userRole);
  if (!hasAccess || userRole !== 'ADMIN') {
    const error = new Error('Access denied');
    error.code = 'FORBIDDEN';
    error.statusCode = 403;
    throw error;
  }

  const updated = await prisma.task.update({
    where: { id: taskId },
    data: updateData,
    include: {
      assignee: { select: { id: true, name: true, email: true } },
      creator: { select: { id: true, name: true } },
    },
  });

  logger.info(`Task updated: ${taskId}`);
  return updated;
}

export async function updateTaskStatus(taskId, status, userId, userRole) {
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: { project: true },
  });

  if (!task || task.is_deleted) {
    const error = new Error('Task not found');
    error.code = 'NOT_FOUND';
    error.statusCode = 404;
    throw error;
  }

  const hasAccess = await checkProjectAccess(task.project_id, userId, userRole);
  if (!hasAccess) {
    const error = new Error('Access denied');
    error.code = 'FORBIDDEN';
    error.statusCode = 403;
    throw error;
  }

  if (userRole !== 'ADMIN' && task.assignee_id !== userId) {
    const error = new Error('Can only update status of assigned tasks');
    error.code = 'FORBIDDEN';
    error.statusCode = 403;
    throw error;
  }

  const updated = await prisma.task.update({
    where: { id: taskId },
    data: { status },
    include: {
      assignee: { select: { id: true, name: true, email: true } },
      creator: { select: { id: true, name: true } },
    },
  });

  await prisma.activityLog.create({
    data: {
      user_id: userId,
      action: 'update_status',
      entity_type: 'Task',
      entity_id: taskId,
      metadata: { status },
    },
  });

  logger.info(`Task status updated: ${taskId} → ${status}`);
  return updated;
}

export async function deleteTask(taskId, userId, userRole) {
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: { project: true },
  });

  if (!task || task.is_deleted) {
    const error = new Error('Task not found');
    error.code = 'NOT_FOUND';
    error.statusCode = 404;
    throw error;
  }

  const hasAccess = await checkProjectAccess(task.project_id, userId, userRole);
  if (!hasAccess || userRole !== 'ADMIN') {
    const error = new Error('Access denied');
    error.code = 'FORBIDDEN';
    error.statusCode = 403;
    throw error;
  }

  await prisma.task.update({
    where: { id: taskId },
    data: { is_deleted: true },
  });

  await prisma.activityLog.create({
    data: {
      user_id: userId,
      action: 'delete',
      entity_type: 'Task',
      entity_id: taskId,
      metadata: { title: task.title },
    },
  });

  logger.info(`Task deleted: ${taskId}`);
}

async function checkProjectAccess(projectId, userId, userRole) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: { members: { where: { user_id: userId } } },
  });

  if (!project) return false;
  if (userRole === 'ADMIN') return true;
  if (project.owner_id === userId) return true;
  return project.members.length > 0;
}
