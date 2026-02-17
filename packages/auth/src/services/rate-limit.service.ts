/**
 * Rate limiting service using Redis
 *
 * Implements token bucket algorithm for rate limiting
 */
export class RateLimitService {
  private redis: any; // Redis client
  private enabled: boolean;

  constructor() {
    // Redis client would be initialized here
    this.enabled = !!process.env.REDIS_URL;

    if (!this.enabled) {
      console.warn('⚠️  Rate limiting disabled. Redis not configured.');
    }
  }

  /**
   * Check if request is allowed
   *
   * @param identifier - Unique identifier (user ID, IP, API key, etc.)
   * @param limit - Maximum requests allowed
   * @param window - Time window in seconds
   * @returns { allowed: boolean, remaining: number, resetAt: Date }
   */
  async check(
    identifier: string,
    limit: number,
    window: number
  ): Promise<{
    allowed: boolean;
    remaining: number;
    resetAt: Date;
  }> {
    if (!this.enabled) {
      return {
        allowed: true,
        remaining: limit,
        resetAt: new Date(Date.now() + window * 1000),
      };
    }

    const key = `rate_limit:${identifier}`;
    const now = Math.floor(Date.now() / 1000);
    const windowStart = now - window;

    try {
      // Remove old entries
      await this.redis.zremrangebyscore(key, 0, windowStart);

      // Count current requests
      const count = await this.redis.zcard(key);

      if (count >= limit) {
        // Get oldest request to calculate reset time
        const oldest = await this.redis.zrange(key, 0, 0, 'WITHSCORES');
        const resetAt = new Date((oldest[1] as number + window) * 1000);

        return {
          allowed: false,
          remaining: 0,
          resetAt,
        };
      }

      // Add current request
      await this.redis.zadd(key, now, `${now}-${Math.random()}`);

      // Set expiration
      await this.redis.expire(key, window);

      return {
        allowed: true,
        remaining: limit - count - 1,
        resetAt: new Date(Date.now() + window * 1000),
      };
    } catch (error) {
      console.error('[RateLimit] Error:', error);
      // Fail open - allow request if Redis fails
      return {
        allowed: true,
        remaining: limit,
        resetAt: new Date(Date.now() + window * 1000),
      };
    }
  }

  /**
   * Reset rate limit for identifier
   */
  async reset(identifier: string): Promise<void> {
    if (!this.enabled) return;

    const key = `rate_limit:${identifier}`;
    await this.redis.del(key);
  }
}

export const rateLimitService = new RateLimitService();
