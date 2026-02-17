import { PrismaClient, SubscriptionPlan, MembershipRole } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create test users
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@veraldlabs.co.uk' },
    update: {},
    create: {
      email: 'admin@veraldlabs.co.uk',
      passwordHash: '$2b$10$YourBcryptHashHere', // Replace with actual hash
      name: 'VeraldLabs Admin',
      emailVerified: true,
      emailVerifiedAt: new Date(),
    },
  });

  const testUser = await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {},
    create: {
      email: 'test@example.com',
      passwordHash: '$2b$10$YourBcryptHashHere',
      name: 'Test User',
      emailVerified: true,
      emailVerifiedAt: new Date(),
    },
  });

  console.log('✅ Created users');

  // Create VeraldLabs organization
  const veraldLabsOrg = await prisma.organization.upsert({
    where: { slug: 'veraldlabs' },
    update: {},
    create: {
      name: 'VeraldLabs',
      slug: 'veraldlabs',
      description: 'VeraldLabs AI Platform',
      ownerId: adminUser.id,
      plan: SubscriptionPlan.ENTERPRISE,
    },
  });

  console.log('✅ Created organization');

  // Add memberships
  await prisma.membership.upsert({
    where: {
      userId_organizationId: {
        userId: adminUser.id,
        organizationId: veraldLabsOrg.id,
      },
    },
    update: {},
    create: {
      userId: adminUser.id,
      organizationId: veraldLabsOrg.id,
      role: MembershipRole.OWNER,
    },
  });

  await prisma.membership.upsert({
    where: {
      userId_organizationId: {
        userId: testUser.id,
        organizationId: veraldLabsOrg.id,
      },
    },
    update: {},
    create: {
      userId: testUser.id,
      organizationId: veraldLabsOrg.id,
      role: MembershipRole.ADMIN,
    },
  });

  console.log('✅ Created memberships');

  // Create sample products
  await prisma.product.create({
    data: {
      name: 'AI Agent Platform',
      slug: 'ai-agent-platform',
      description: 'Build and deploy AI agents at scale',
      organizationId: veraldLabsOrg.id,
      status: 'PUBLISHED',
      visibility: 'PUBLIC',
    },
  });

  await prisma.product.create({
    data: {
      name: 'Developer API',
      slug: 'developer-api',
      description: 'RESTful API for AI services integration',
      organizationId: veraldLabsOrg.id,
      status: 'PUBLISHED',
      visibility: 'PUBLIC',
    },
  });

  console.log('✅ Created products');

  console.log('🎉 Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
