import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Seed UserRole
  const userRoles = [
    { id: 1, name: 'SUPER_ADMIN' },
    { id: 2, name: 'ORG_ADMIN' },
    { id: 3, name: 'USER' }
  ];

  console.log('Seeding UserRole...');
  for (const role of userRoles) {
    await prisma.userRole.upsert({
      where: { id: role.id },
      update: {},
      create: role,
    });
  }

  // Seed OrganizationStatus
  const orgStatuses = [
    { id: 1, name: 'ACTIVE' },
    { id: 2, name: 'INACTIVE' },
    { id: 3, name: 'SUSPENDED' }
  ];

  console.log('Seeding OrganizationStatus...');
  for (const status of orgStatuses) {
    await prisma.organizationStatus.upsert({
      where: { id: status.id },
      update: {},
      create: status,
    });
  }

  // Create a default organization
  console.log('Creating default organization...');
  const organization = await prisma.organization.upsert({
    where: { slug: 'default-org' },
    update: {},
    create: {
      name: 'Default Organization',
      slug: 'default-org',
      description: 'Default system organization',
      statusId: 1, // ACTIVE
    },
  });

  // Create super admin user
  console.log('Creating super admin user...');
  const hashedPassword = await bcrypt.hash('Rehan@123', 10);
  
  const superAdmin = await prisma.user.upsert({
    where: { email: 'syed.rehanul.haque@gmail.com' },
    update: {},
    create: {
      email: 'syed.rehanul.haque@gmail.com',
      firstName: 'Syed',
      lastName: 'Rehanul Haque',
      password: hashedPassword,
      roleId: 1, // SUPER_ADMIN
      organizationId: organization.id,
      isActive: true,
      emailVerified: true,
    },
  });

  console.log('✅ Database seeded successfully!');
  console.log(`👤 Super Admin User: ${superAdmin.email}`);
  console.log(`🏢 Default Organization: ${organization.name}`);
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });