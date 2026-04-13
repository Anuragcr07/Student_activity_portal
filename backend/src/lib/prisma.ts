import { PrismaClient } from '@prisma/client';

// Simple initialization. It will automatically look for DATABASE_URL in .env
const prisma = new PrismaClient();

export default prisma;