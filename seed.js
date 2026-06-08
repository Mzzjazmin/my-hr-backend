const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Starting the seeding process...');

  // 1. Create the Default Roles
  const roles = ['Admin', 'COO', 'HR', 'Manager', 'Finance', 'Employee'];
  
  for (const roleName of roles) {
    await prisma.role.upsert({
      where: { name: roleName },
      update: {},
      create: {
        name: roleName,
        permissions: { all: true } // We will refine permissions later
      },
    });
    console.log(`Role created: ${roleName}`);
  }

  // 2. Fetch the Admin Role ID
  const adminRole = await prisma.role.findUnique({
    where: { name: 'Admin' }
  });

  // 3. Create the First Admin User
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@mycompany.com' },
    update: {},
    create: {
      email: 'admin@mycompany.com',
      phone: '08000000000',
      // We are using a simple string for now. Later we will hash this for security!
      passwordHash: 'admin123', 
      roleId: adminRole.id,
      status: 'ACTIVE'
    },
  });
  console.log(`Admin user created with email: ${adminUser.email}`);

  console.log('Seeding finished successfully! 🌱');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
  