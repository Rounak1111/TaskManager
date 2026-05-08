import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function getDashboardStats(userId, userRole) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  let projectWhere, taskWhere;

  if (userRole === 'ADMIN') {
    projectWhere = { owner_id: userId };
    taskWhere = {
      project: { owner_id: userId },
      is_deleted: false,
    };
  } else {
    projectWhere = {
      OR: [
        { owner_id: userId },
        { members: { some: { user_id: userId } } },
      ],
    };
    taskWhere = {
      project: {
        OR: [
          { owner_id: userId },
          { members: { some: { user_id: userId } } },
        ],
      },
      is_deleted: false,
    };
  }

  const [totalProjects, totalTasks, tasksDueToday, overdueTasks, recentActivity] = await Promise.all([
    prisma.project.count({ where: projectWhere }),
    prisma.task.count({ where: taskWhere }),
    prisma.task.count({
      where: {
        ...taskWhere,
        due_date: { gte: today, lt: tomorrow },
        status: { not: 'DONE' },
      },
    }),
    prisma.task.findMany({
      where: {
        ...taskWhere,
        due_date: { lt: today },
        status: { not: 'DONE' },
      },
      include: {
        project: { select: { name: true } },
        assignee: { select: { name: true } },
      },
      take: 10,
      orderBy: { due_date: 'asc' },
    }),
    prisma.activityLog.findMany({
      where: { user_id: userId },
      include: { user: { select: { name: true } } },
      take: 15,
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  return {
    totalProjects,
    totalTasks,
    tasksDueToday,
    overdueTasks,
    recentActivity,
  };
}

export async function getTaskStats(userId, userRole) {
  let taskWhere;

  if (userRole === 'ADMIN') {
    taskWhere = {
      project: { owner_id: userId },
      is_deleted: false,
    };
  } else {
    taskWhere = {
      project: {
        OR: [
          { owner_id: userId },
          { members: { some: { user_id: userId } } },
        ],
      },
      is_deleted: false,
    };
  }

  const tasks = await prisma.task.findMany({
    where: taskWhere,
    select: { status: true, priority: true },
  });

  const statusBreakdown = {
    TODO: 0,
    IN_PROGRESS: 0,
    REVIEW: 0,
    DONE: 0,
  };

  const priorityBreakdown = {
    LOW: 0,
    MEDIUM: 0,
    HIGH: 0,
    CRITICAL: 0,
  };

  tasks.forEach((task) => {
    statusBreakdown[task.status]++;
    priorityBreakdown[task.priority]++;
  });

  return {
    statusBreakdown,
    priorityBreakdown,
  };
}
