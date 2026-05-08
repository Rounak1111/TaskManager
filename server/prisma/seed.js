import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clear existing data
  await prisma.activityLog.deleteMany({});
  await prisma.task.deleteMany({});
  await prisma.projectMember.deleteMany({});
  await prisma.project.deleteMany({});
  await prisma.user.deleteMany({});

  // Create users
  const adminPassword = await bcrypt.hash('Admin@1234', 10);
  const memberPassword = await bcrypt.hash('Member@1234', 10);

  const admin = await prisma.user.create({
    data: {
      name: 'Admin User',
      email: 'admin@demo.com',
      password_hash: adminPassword,
      role: 'ADMIN',
    },
  });

  const alice = await prisma.user.create({
    data: {
      name: 'Alice Johnson',
      email: 'alice@demo.com',
      password_hash: memberPassword,
      role: 'MEMBER',
    },
  });

  const bob = await prisma.user.create({
    data: {
      name: 'Bob Smith',
      email: 'bob@demo.com',
      password_hash: memberPassword,
      role: 'MEMBER',
    },
  });

  console.log('✅ Users created');

  // Create projects
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 7);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const project1 = await prisma.project.create({
    data: {
      name: 'Website Redesign',
      description: 'Complete redesign of company website',
      owner_id: admin.id,
      deadline: nextWeek,
    },
  });

  const project2 = await prisma.project.create({
    data: {
      name: 'Mobile App Development',
      description: 'Build iOS and Android apps',
      owner_id: admin.id,
      deadline: new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000),
    },
  });

  console.log('✅ Projects created');

  // Add members to projects
  await prisma.projectMember.create({
    data: { project_id: project1.id, user_id: alice.id },
  });

  await prisma.projectMember.create({
    data: { project_id: project1.id, user_id: bob.id },
  });

  await prisma.projectMember.create({
    data: { project_id: project2.id, user_id: alice.id },
  });

  console.log('✅ Members added');

  // Create tasks
  const tasks = [
    {
      title: 'Design homepage mockups',
      description: 'Create high-fidelity mockups for homepage',
      project_id: project1.id,
      assignee_id: alice.id,
      created_by: admin.id,
      status: 'DONE',
      priority: 'HIGH',
      due_date: yesterday,
    },
    {
      title: 'Implement responsive layout',
      description: 'Make website responsive across all devices',
      project_id: project1.id,
      assignee_id: bob.id,
      created_by: admin.id,
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      due_date: tomorrow,
    },
    {
      title: 'Fix overdue tasks bug',
      description: 'Debug and fix the overdue tasks calculation',
      project_id: project1.id,
      assignee_id: alice.id,
      created_by: admin.id,
      status: 'TODO',
      priority: 'CRITICAL',
      due_date: today,
    },
    {
      title: 'Setup database schema',
      description: 'Create initial database schema for app',
      project_id: project2.id,
      assignee_id: alice.id,
      created_by: admin.id,
      status: 'DONE',
      priority: 'CRITICAL',
      due_date: yesterday,
    },
    {
      title: 'Develop authentication system',
      description: 'Implement JWT-based authentication',
      project_id: project2.id,
      assignee_id: bob.id,
      created_by: admin.id,
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      due_date: nextWeek,
    },
    {
      title: 'Create UI components library',
      description: 'Build reusable UI component library',
      project_id: project2.id,
      assignee_id: null,
      created_by: admin.id,
      status: 'TODO',
      priority: 'MEDIUM',
      due_date: new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000),
    },
  ];

  for (const taskData of tasks) {
    await prisma.task.create({ data: taskData });
  }

  console.log('✅ Tasks created');

  // Create activity logs
  await prisma.activityLog.createMany({
    data: [
      {
        user_id: admin.id,
        action: 'register',
        entity_type: 'User',
        entity_id: admin.id,
      },
      {
        user_id: alice.id,
        action: 'register',
        entity_type: 'User',
        entity_id: alice.id,
      },
      {
        user_id: bob.id,
        action: 'register',
        entity_type: 'User',
        entity_id: bob.id,
      },
      {
        user_id: admin.id,
        action: 'create',
        entity_type: 'Project',
        entity_id: project1.id,
        metadata: { name: project1.name },
      },
      {
        user_id: admin.id,
        action: 'create',
        entity_type: 'Project',
        entity_id: project2.id,
        metadata: { name: project2.name },
      },
    ],
  });

  console.log('✅ Activity logs created');

  console.log('
✨ Seeding complete!

Demo Credentials:
  Admin:  admin@demo.com / Admin@1234
  Member: alice@demo.com / Member@1234
  Member: bob@demo.com   / Member@1234
');

  await prisma.$disconnect();
}

main().catch((err) => {
  console.error('❌ Seed error:', err);
  process.exit(1);
});
