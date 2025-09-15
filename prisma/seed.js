const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seed...');

  const hashedPassword = await bcrypt.hash('password123', 10);
  
  const user1 = await prisma.user.create({
    data: {
      name: 'Alice Johnson',
      email: 'alice@example.com',
      passwordHash: hashedPassword,
    },
  });

  const user2 = await prisma.user.create({
    data: {
      name: 'Bob Smith',
      email: 'bob@example.com',
      passwordHash: hashedPassword,
    },
  });

  const poll = await prisma.poll.create({
    data: {
      question: 'What is your favorite programming language?',
      isPublished: true,
      creatorId: user1.id,
      options: {
        create: [
          { text: 'JavaScript' },
          { text: 'Python' },
          { text: 'Java' },
          { text: 'Go' },
        ],
      },
    },
    include: {
      options: true,
    },
  });

  console.log('Seed completed successfully!');
  console.log('User IDs:', { user1: user1.id, user2: user2.id });
  console.log('Poll ID:', poll.id);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });