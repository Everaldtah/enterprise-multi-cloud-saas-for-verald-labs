import { SetMetadata } from '@nestjs/common';

/**
 * Public decorator - mark endpoint as public (bypasses JWT auth)
 *
 * Usage:
 * ```typescript
 * @Public()
 * @Post('auth/register')
 * register() { ... }
 * ```
 */
export const Public = () => SetMetadata('isPublic', true);
