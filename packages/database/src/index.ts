import { PrismaClient } from '@prisma/client';

/**
 * Prisma Client singleton for database operations
 *
 * Usage:
 * ```typescript
 * import { prisma } from '@veraldlabs/database';
 *
 * const user = await prisma.user.findUnique({ where: { id } });
 * ```
 */

class PrismaClientSingleton {
  private static instance: PrismaClient;

  static getInstance(): PrismaClient {
    if (!PrismaClientSingleton.instance) {
      PrismaClientSingleton.instance = new PrismaClient({
        log:
          process.env.NODE_ENV === 'development'
            ? ['query', 'error', 'warn']
            : ['error'],
      });

      // Log queries in development
      if (process.env.NODE_ENV === 'development') {
        PrismaClientSingleton.instance.$use(async (params, next) => {
          const before = Date.now();
          const result = await next(params);
          const after = Date.now();
          console.log(
            `Query ${params.model}.${params.action} took ${after - before}ms`
          );
          return result;
        });
      }
    }

    return PrismaClientSingleton.instance;
  }
}

export const prisma = PrismaClientSingleton.getInstance();

// Export Prisma types
export * from '@prisma/client';

export default prisma;
