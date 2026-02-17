import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { prisma } from '@veraldlabs/database';
import { maskApiKey } from '@veraldlabs/common';

/**
 * API Key Authentication Guard
 *
 * Validates API keys from X-Api-Key header
 */
@Injectable()
export class ApiKeyGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const apiKey = request.headers['x-api-key'];

    if (!apiKey) {
      throw new UnauthorizedException('API key required');
    }

    try {
      // Look up API key in database
      const keyRecord = await prisma.apiKey.findUnique({
        where: { key: apiKey },
        include: {
          organization: true,
          user: {
            select: {
              id: true,
              email: true,
              name: true,
            },
          },
        },
      });

      if (!keyRecord) {
        throw new UnauthorizedException('Invalid API key');
      }

      // Check if key is expired
      if (keyRecord.expiresAt && keyRecord.expiresAt < new Date()) {
        throw new UnauthorizedException('API key has expired');
      }

      // Check if key is revoked
      if (keyRecord.revokedAt) {
        throw new UnauthorizedException('API key has been revoked');
      }

      // Update last used timestamp
      await prisma.apiKey.update({
        where: { id: keyRecord.id },
        data: { lastUsedAt: new Date() },
      });

      // Attach to request
      request.apiKey = {
        id: keyRecord.id,
        name: keyRecord.name,
        lastFour: maskApiKey(keyRecord.key),
        scopes: keyRecord.scopes,
      };
      request.organization = keyRecord.organization;
      request.user = keyRecord.user;

      return true;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      console.error('[ApiKeyGuard] Error:', error);
      throw new UnauthorizedException('API key validation failed');
    }
  }
}
