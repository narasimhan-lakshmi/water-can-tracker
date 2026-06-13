import app from './app.js';
import { env } from './config/env.js';
import prisma from './config/prisma.js';

async function startServer() {
  try {
    await prisma.$connect();
    console.log('Database connected successfully');

    app.listen(env.port, () => {
      console.log(`Server running on http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

startServer();
