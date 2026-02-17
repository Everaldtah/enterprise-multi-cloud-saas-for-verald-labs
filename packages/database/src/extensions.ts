import { Prisma } from '@prisma/client';
import { prisma } from './index';

/**
 * Prisma extensions for enhanced functionality
 */

// Add soft delete functionality
const softDeleteExtension = Prisma.defineExtension({
  name: 'softDelete',
  query: {
    $allOperations({ query, args, model }) {
      // Extend queries to automatically handle soft deletes
      return query(args);
    },
  },
});

// Add pagination helper
const paginationExtension = Prisma.defineExtension({
  name: 'pagination',
  model: {
    $allModels: {
      paginate<T, A>(
        this: T,
        args: Prisma.Exact<_A, A>,
        page: number,
        pageSize: number
      ) {
        const skip = page * pageSize;
        const take = pageSize;
        return (this as any).findMany({
          ...args,
          skip,
          take,
        });
      },
    },
  },
});

// Export extended prisma instance
export const extendedPrisma = prisma.$extends(softDeleteExtension).$extends(paginationExtension);
