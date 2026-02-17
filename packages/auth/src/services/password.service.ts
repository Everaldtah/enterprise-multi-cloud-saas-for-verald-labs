import * as argon2 from 'argon2';

/**
 * Password hashing and verification service
 *
 * Uses Argon2 (winner of Password Hashing Competition 2015)
 * More secure than bcrypt/scrypt
 */
export class PasswordService {
  /**
   * Hash password using Argon2id (recommended best practice)
   */
  async hash(password: string): Promise<string> {
    return argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: 65536, // 64 MB
      timeCost: 3,
      parallelism: 4,
    });
  }

  /**
   * Verify password against hash
   */
  async verify(hash: string, password: string): Promise<boolean> {
    try {
      return await argon2.verify(hash, password);
    } catch (error) {
      return false;
    }
  }

  /**
   * Generate random secure password
   */
  generateSecurePassword(length = 16): string {
    const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()';
    const array = new Uint8Array(length);
    crypto.getRandomValues(array);
    let password = '';
    for (let i = 0; i < length; i++) {
      password += charset[array[i] % charset.length];
    }
    return password;
  }

  /**
   * Calculate password strength score (0-100)
   */
  calculateStrength(password: string): {
    score: number;
    label: 'weak' | 'fair' | 'good' | 'strong';
  } {
    let score = 0;

    // Length bonus
    if (password.length >= 8) score += 20;
    if (password.length >= 12) score += 20;
    if (password.length >= 16) score += 10;

    // Character variety
    if (/[a-z]/.test(password)) score += 10;
    if (/[A-Z]/.test(password)) score += 10;
    if (/\d/.test(password)) score += 10;
    if (/[^a-zA-Z0-9]/.test(password)) score += 20;

    // Clamp to 0-100
    score = Math.min(100, Math.max(0, score));

    let label: 'weak' | 'fair' | 'good' | 'strong';
    if (score < 40) label = 'weak';
    else if (score < 60) label = 'fair';
    else if (score < 80) label = 'good';
    else label = 'strong';

    return { score, label };
  }
}

export const passwordService = new PasswordService();
