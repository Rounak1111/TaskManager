import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger.js';

const prisma = new PrismaClient();

export async function createProject(projectData, userId) {
  const project = await prisma.project.create({
    data: {
      name: projectData.name,
      description: projectData.description,
      deadline: projectData.deadline,
      owner_id: userId,
    },
    include: { members: true },
  });

  await prisma.activityLog.create({
    data: {
      user_id: userId,
      action: 'create',
      entity_type: 'Project',
      entity_id: project.id,
      metadata: { name: project.name },
    },
  });

  logger.info(`Project created: ${project.id}`);
  return project;
}

export async function getProjectList(userId, userRole, page = 1, limit = 20) {
  const skip = (page - 1) * limit;

  let where;
  if (userRole === 'ADMIN') {
    where = { owner_id: userId };
  } else {
    where = {
      OR: [
        { owner_id: userId },
        { members: { some: { user_id: userId } } },
      ],
    };
  }

  const [projects, total] = await Promise.all([
    prisma.project.findMany({
      where,
      include: {
        members: { select: { user_id: true } },
        tasks: { where: { is_deleted: false }, select: { status: true } },
      },
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.project.count({ where }),
  ]);

  return {
    projects: projects.map((p) => ({
      ...p,
      memberCount: p.members.length,
      taskProgress: {
        done: p.tasks.filter((t) => t.status === 'DONE').length,
        total: p.tasks.length,
      },
    })),
    total,
    page,
    limit,
  };
}

export async function getProjectDetail(projectId, userId, userRole) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: {
      owner: { select: { id: true, name: true, email: true } },
      members: {
        include: { user: { select: { id: true, name: true, email: true } } },
      },
      tasks: {
        where: { is_deleted: false },
        include: {
          assignee: { select: { id: true, name: true, email: true } },
          creator: { select: { id: true, name: true } },
        },
      },
    },
  });

  if (!project) {
    const error = new Error('Project not found');
    error.code = 'NOT_FOUND';
    error.statusCode = 404;
    throw error;
  }

  const isOwner = project.owner_id === userId;
  const isMember = project.members.some((m) => m.user_id === userId);
  const hasAccess = userRole === 'ADMIN' || isOwner || isMember;

  if (!hasAccess) {
    const error = new Error('Access denied');
    error.code = 'FORBIDDEN';
    error.statusCode = 403;
    throw error;
  }

  return project;
}

export async function updateProject(projectId, updateData, userId, userRole) {
  const project = await prisma.project.findUnique({ where: { id: projectId } });

  if (!project) {
    const error = new Error('Project not found');
    error.code = 'NOT_FOUND';
    error.statusCode = 404;
    throw error;
  }

  if (userRole !== 'ADMIN' && project.owner_id !== userId) {
    const error = new Error('Access denied');
    error.code = 'FORBIDDEN';
    error.statusCode = 403;
    throw error;
  }

  const updated = await prisma.project.update({
    where: { id: projectId },
    data: updateData,
    include: { members: true },
  });

  logger.info(`Project updated: ${projectId}`);
  return updated;
}

export async function deleteProject(projectId, userId, userRole) {
  const project = await prisma.project.findUnique({ where: { id: projectId } });

  if (!project) {
    const error = new Error('Project not found');
    error.code = 'NOT_FOUND';
    error.statusCode = 404;
    throw error;
  }

  if (userRole !== 'ADMIN' && project.owner_id !== userId) {
    const error = new Error('Access denied');
    error.code = 'FORBIDDEN';
    error.statusCode = 403;
    throw error;
  }

  await prisma.task.updateMany({
    where: { project_id: projectId },
    data: { is_deleted: true },
  });

  await prisma.projectMember.deleteMany({ where: { project_id: projectId } });

  await prisma.project.delete({ where: { id: projectId } });

  await prisma.activityLog.create({
    data: {
      user_id: userId,
      action: 'delete',
      entity_type: 'Project',
      entity_id: projectId,
      metadata: { name: project.name },
    },
  });

  logger.info(`Project deleted: ${projectId}`);
}

export async function addProjectMember(projectId, email, userId, userRole) {
  const project = await prisma.project.findUnique({ where: { id: projectId } });

  if (!project) {
    const error = new Error('Project not found');
    error.code = 'NOT_FOUND';
    error.statusCode = 404;
    throw error;
  }

  if (userRole !== 'ADMIN' && project.owner_id !== userId) {
    const error = new Error('Access denied');
    error.code = 'FORBIDDEN';
    error.statusCode = 403;
    throw error;
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    const error = new Error('User not found');
    error.code = 'NOT_FOUND';
    error.statusCode = 404;
    throw error;
  }

  const existing = await prisma.projectMember.findUnique({
    where: { project_id_user_id: { project_id: projectId, user_id: user.id } },
  });

  if (existing) {
    const error = new Error('User already member');
    error.code = 'CONFLICT';
    error.statusCode = 409;
    throw error;
  }

  const member = await prisma.projectMember.create({
    data: { project_id: projectId, user_id: user.id },
    include: { user: { select: { id: true, name: true, email: true } } },
  });

  await prisma.activityLog.create({
    data: {
      user_id: userId,
      action: 'add_member',
      entity_type: 'ProjectMember',
      entity_id: member.id,
      metadata: { project_id: projectId, user_email: email },
    },
  });

  logger.info(`Member added to project: ${projectId}, ${email}`);
  return member;
}

export async function removeProjectMember(projectId, memberId, userId, userRole) {
  const project = await prisma.project.findUnique({ where: { id: projectId } });

  if (!project) {
    const error = new Error('Project not found');
    error.code = 'NOT_FOUND';
    error.statusCode = 404;
    throw error;
  }

  if (userRole !== 'ADMIN' && project.owner_id !== userId) {
    const error = new Error('Access denied');
    error.code = 'FORBIDDEN';
    error.statusCode = 403;
    throw error;
  }

  const member = await prisma.projectMember.findUnique({
    where: { id: memberId },
    include: { user: true },
  });

  if (!member || member.project_id !== projectId) {
    const error = new Error('Member not found');
    error.code = 'NOT_FOUND';
    error.statusCode = 404;
    throw error;
  }

  await prisma.projectMember.delete({ where: { id: memberId } });

  await prisma.activityLog.create({
    data: {
      user_id: userId,
      action: 'remove_member',
      entity_type: 'ProjectMember',
      entity_id: memberId,
      metadata: { project_id: projectId, user_email: member.user.email },
    },
  });

  logger.info(`Member removed from project: ${projectId}, ${member.user.email}`);
}
