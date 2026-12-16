type RateLimitEntry = {
  count: number;
  resetAt: number;
};

const buckets = new Map<string, RateLimitEntry>();
const MAX_BUCKETS = 5000;

export interface RateLimitResult {
  success: boolean;
  remaining: number;
  resetAt: number;
  retryAfterSeconds: number;
}

/**
 * Rate limiter in-memory dengan fixed window.
 * Catatan: pada deployment serverless multi-instance, limit bersifat per-instance.
 * Untuk traffic tinggi, ganti dengan penyimpanan bersama (mis. Upstash Redis).
 */
export function rateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();

  if (buckets.size > MAX_BUCKETS) {
    buckets.forEach((entry, bucketKey) => {
      if (entry.resetAt <= now) {
        buckets.delete(bucketKey);
      }
    });
  }

  const current = buckets.get(key);
  const retryAfterSeconds = (resetAt: number) =>
    Math.max(1, Math.ceil((resetAt - now) / 1000));

  if (!current || current.resetAt <= now) {
    const resetAt = now + windowMs;
    buckets.set(key, { count: 1, resetAt });
    return {
      success: true,
      remaining: Math.max(0, limit - 1),
      resetAt,
      retryAfterSeconds: retryAfterSeconds(resetAt),
    };
  }

  current.count += 1;

  return {
    success: current.count <= limit,
    remaining: Math.max(0, limit - current.count),
    resetAt: current.resetAt,
    retryAfterSeconds: retryAfterSeconds(current.resetAt),
  };
}

export function resetRateLimit(key: string): void {
  buckets.delete(key);
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0]?.trim() || 'unknown';
  }

  const realIp = req.headers.get('x-real-ip');
  if (realIp) {
    return realIp.trim();
  }

  return 'unknown';
}
