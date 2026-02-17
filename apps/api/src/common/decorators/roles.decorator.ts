import { SetMetadata } from '@nestjs/common';
import { MembershipRole } from '@veraldlabs/common';

/**
 * Roles decorator - specify required roles for endpoint
 *
 * Usage:
 * ```typescript
 * @Roles(MembershipRole.ADMIN, MembershipRole.OWNER)
 * @UseGuards(JwtAuthGuard, RolesGuard)
 * @Delete('organizations/:id')
 * deleteOrganization() { ... }
 * ```
 */
export const Roles = (...roles: MembershipRole[]) =>
  SetMetadata('roles', roles);
