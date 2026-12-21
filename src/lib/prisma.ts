import { PrismaClient, Prisma } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export function isDatabaseUrlConfigured(): boolean {
  const url = process.env.DATABASE_URL;
  return Boolean(url && url.startsWith('postgres'));
}

export function isDatabaseConnectionError(error: unknown): boolean {
  if (!error) return false;
  if (error instanceof Prisma.PrismaClientInitializationError) return true;
  if (error instanceof Prisma.PrismaClientRustPanicError) return true;
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    return ['P1000', 'P1001', 'P1002', 'P1003', 'P1008', 'P1017', 'P2021', 'P2022'].includes(
      error.code
    );
  }
  const msg = error instanceof Error ? error.message : String(error);
  return (
    msg.includes("Can't reach database server") ||
    msg.includes('Connection refused') ||
    msg.includes('ECONNREFUSED') ||
    msg.includes('does not exist') ||
    msg.includes('Environment variable not found: DATABASE_URL')
  );
}
