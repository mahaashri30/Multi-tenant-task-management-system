import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/utils/password.js';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create organizations
  const org1 = await prisma.organization.create({
    data: {
      name: 'Acme Corporation',
      slug: 'acme-corp',
    },
  });

  const org2 = await prisma.organization.create({
    data: {
      name: 'TechStart Inc',
      slug: 'techstart',
    },
  });

  console.log(`Created organizations: ${org1.name}, ${org2.name}`);

  // Create users for org1
  const passwordHash = await hashPassword('password123');

  const admin1 = await prisma.user.create({
    data: {
      email: 'admin@acme.com',
      name: 'Alice Admin',
      passwordHash,
      role: 'ADMIN',
      organizationId: org1.id,
    },
  });

  const member1 = await prisma.user.create({
    data: {
      email: 'john@acme.com',
      name: 'John Member',
      passwordHash,
      role: 'MEMBER',
      organizationId: org1.id,
    },
  });

  const member2 = await prisma.user.create({
    data: {
      email: 'jane@acme.com',
      name: 'Jane Member',
      passwordHash,
      role: 'MEMBER',
      organizationId: org1.id,
    },
  });

  console.log(`Created users for ${org1.name}: ${admin1.name}, ${member1.name}, ${member2.name}`);

  // Create users for org2
  const admin2 = await prisma.user.create({
    data: {
      email: 'admin@techstart.com',
      name: 'Bob Admin',
      passwordHash,
      role: 'ADMIN',
      organizationId: org2.id,
    },
  });

  const member3 = await prisma.user.create({
    data: {
      email: 'mike@techstart.com',
      name: 'Mike Member',
      passwordHash,
      role: 'MEMBER',
      organizationId: org2.id,
    },
  });

  console.log(`Created users for ${org2.name}: ${admin2.name}, ${member3.name}`);

  // Create tasks for org1
  const task1 = await prisma.task.create({
    data: {
      title: 'Design new landing page',
      description: 'Create a modern, responsive landing page',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      organizationId: org1.id,
      createdById: admin1.id,
      assignedToId: member1.id,
    },
  });

  const task2 = await prisma.task.create({
    data: {
      title: 'Fix login bug',
      description: 'Users reporting 500 errors on login',
      status: 'TODO',
      priority: 'HIGH',
      organizationId: org1.id,
      createdById: admin1.id,
      assignedToId: member2.id,
    },
  });

  const task3 = await prisma.task.create({
    data: {
      title: 'Update documentation',
      description: 'Add API documentation for new endpoints',
      status: 'TODO',
      priority: 'MEDIUM',
      organizationId: org1.id,
      createdById: member1.id,
      assignedToId: null,
    },
  });

  const task4 = await prisma.task.create({
    data: {
      title: 'Review PRs',
      description: 'Code review for pending pull requests',
      status: 'DONE',
      priority: 'LOW',
      organizationId: org1.id,
      createdById: admin1.id,
      assignedToId: null,
    },
  });

  console.log(`Created ${4} tasks for ${org1.name}`);

  // Create tasks for org2
  const task5 = await prisma.task.create({
    data: {
      title: 'Setup CI/CD pipeline',
      description: 'Configure GitHub Actions for automated testing',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      organizationId: org2.id,
      createdById: admin2.id,
      assignedToId: member3.id,
    },
  });

  const task6 = await prisma.task.create({
    data: {
      title: 'Database optimization',
      description: 'Add indexes and optimize slow queries',
      status: 'TODO',
      priority: 'MEDIUM',
      organizationId: org2.id,
      createdById: admin2.id,
    },
  });

  console.log(`Created ${2} tasks for ${org2.name}`);

  // Create audit logs
  await prisma.auditLog.create({
    data: {
      organizationId: org1.id,
      actorUserId: admin1.id,
      action: 'TASK_CREATED',
      entityType: 'Task',
      entityId: task1.id,
      taskId: task1.id,
      newData: { title: task1.title, status: task1.status },
    },
  });

  await prisma.auditLog.create({
    data: {
      organizationId: org1.id,
      actorUserId: admin1.id,
      action: 'TASK_ASSIGNED',
      entityType: 'Task',
      entityId: task1.id,
      taskId: task1.id,
      oldData: { assignedToId: null },
      newData: { assignedToId: member1.id },
    },
  });

  console.log('Database seeded successfully!');
}

main()
  .catch((error) => {
    console.error('Seeding error:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
