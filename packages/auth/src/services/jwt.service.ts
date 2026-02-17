import { sign, verify, Secret } from 'jsonwebtoken';
import { JWTPayload, TokenPair } from '@veraldlabs/common';

/**
 * JWT token management service
 */
export class JWTService {
  private accessSecret: Secret;
  private refreshSecret: Secret;
  private accessExpiration: string;
  private refreshExpiration: string;

  constructor() {
    this.accessSecret = process.env.JWT_ACCESS_SECRET || 'insecure-access-secret';
    this.refreshSecret = process.env.JWT_REFRESH_SECRET || 'insecure-refresh-secret';
    this.accessExpiration = process.env.JWT_ACCESS_EXPIRATION || '15m';
    this.refreshExpiration = process.env.JWT_REFRESH_EXPIRATION || '7d';

    this.validateSecrets();
  }

  /**
   * Validate that secrets are properly configured
   */
  private validateSecrets(): void {
    if (this.accessSecret === 'insecure-access-secret') {
      console.warn('⚠️  Using insecure JWT access secret. Set JWT_ACCESS_SECRET in production!');
    }
    if (this.refreshSecret === 'insecure-refresh-secret') {
      console.warn('⚠️  Using insecure JWT refresh secret. Set JWT_REFRESH_SECRET in production!');
    }
  }

  /**
   * Generate access token
   */
  generateAccessToken(payload: Omit<JWTPayload, 'type'>): string {
    return sign(
      { ...payload, type: 'access' as const },
      this.accessSecret,
      { expiresIn: this.accessExpiration }
    );
  }

  /**
   * Generate refresh token
   */
  generateRefreshToken(payload: Omit<JWTPayload, 'type'>): string {
    return sign(
      { ...payload, type: 'refresh' as const },
      this.refreshSecret,
      { expiresIn: this.refreshExpiration }
    );
  }

  /**
   * Generate both access and refresh tokens
   */
  generateTokens(payload: Omit<JWTPayload, 'type'>): TokenPair {
    const accessToken = this.generateAccessToken(payload);
    const refreshToken = this.generateRefreshToken(payload);

    // Decode to get expiration time
    const decoded = verify(accessToken, this.accessSecret) as any;
    const expiresIn = decoded.exp * 1000 - Date.now();

    return {
      accessToken,
      refreshToken,
      expiresIn,
    };
  }

  /**
   * Verify access token
   */
  verifyAccessToken(token: string): JWTPayload {
    try {
      return verify(token, this.accessSecret) as JWTPayload;
    } catch (error) {
      throw new Error('Invalid access token');
    }
  }

  /**
   * Verify refresh token
   */
  verifyRefreshToken(token: string): JWTPayload {
    try {
      return verify(token, this.refreshSecret) as JWTPayload;
    } catch (error) {
      throw new Error('Invalid refresh token');
    }
  }

  /**
   * Verify token (auto-detect type)
   */
  verifyToken(token: string): JWTPayload {
    try {
      return this.verifyAccessToken(token);
    } catch {
      return this.verifyRefreshToken(token);
    }
  }

  /**
   * Decode token without verification (for debugging)
   */
  decode(token: string): JWTPayload | null {
    try {
      return decode(token) as any;
    } catch {
      return null;
    }
  }

  /**
   * Get token expiration date
   */
  getTokenExpiration(token: string): Date | null {
    const decoded = this.decode(token);
    return decoded?.exp ? new Date(decoded.exp * 1000) : null;
  }

  /**
   * Check if token is expired
   */
  isTokenExpired(token: string): boolean {
    const expiration = this.getTokenExpiration(token);
    return expiration ? expiration < new Date() : true;
  }
}

export const jwtService = new JWTService();
