import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * Get current organization from request
 */
export const CurrentOrganization = createParamDecorator(
  (data: keyof unknown | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const organization = request.organization;

    return data ? organization?.[data] : organization;
  }
);
