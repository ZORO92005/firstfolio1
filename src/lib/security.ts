import crypto from 'node:crypto';
import type { NextRequest } from 'next/server';

const SCRYPT_PARAMS = { N: 16384, r: 8, p: 1 } as const;

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64, SCRYPT_PARAMS).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!storedHash || !storedHash.startsWith('scrypt:')) return false;
  const parts = storedHash.split(':');
  if (parts.length !== 3) return false;
  const [, salt, originalHex] = parts;
  if (!salt || !originalHex) return false;

  const derived = crypto.scryptSync(password, salt, 64, SCRYPT_PARAMS);
  const original = Buffer.from(originalHex, 'hex');
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

export function generateOpaqueToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString('base64url');
}

export function hashOpaqueToken(token: string): string {
  const pepper = process.env.SESSION_SECRET || '';
  return crypto.createHash('sha256').update(`${pepper}:${token}`).digest('hex');
}

export function timingSafeEqualHex(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'));
  } catch {
    return false;
  }
}

export function getClientIp(req: Request | NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim().slice(0, 64);
  }
  const realIp = req.headers.get('x-real-ip');
  return (realIp || 'unknown').slice(0, 64);
}

/**
 * CSRF protection for cookie-authenticated state-changing requests.
 * Checks Origin / Referer against the request host and configured trusted origins.
 */
export function verifyRequestOrigin(req: Request | NextRequest): boolean {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') return true;

  const origin = req.headers.get('origin');
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host');

  if (!origin) {
    // Allow non-browser server-to-server calls without Origin (e.g. webhooks verified by HMAC)
    // Browser fetch requests for POST/PATCH/DELETE always attach Origin.
    const referer = req.headers.get('referer');
    if (!referer) return true;
    try {
      const refUrl = new URL(referer);
      return isAllowedOrigin(refUrl.origin, host);
    } catch {
      return false;
    }
  }

  return isAllowedOrigin(origin, host);
}

function isAllowedOrigin(origin: string, host: string | null): boolean {
  try {
    const originUrl = new URL(origin);
    if (host && originUrl.host.toLowerCase() === host.toLowerCase()) return true;

    const trustedRaw = [
      process.env.NEXT_PUBLIC_APP_URL || '',
      process.env.TRUSTED_ORIGINS || '',
    ]
      .join(',')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    for (const candidate of trustedRaw) {
      try {
        if (new URL(candidate).origin.toLowerCase() === originUrl.origin.toLowerCase()) {
          return true;
        }
      } catch {
        // skip malformed configured origin
      }
    }
    return false;
  } catch {
    return false;
  }
}

// =============================================================================
// Sliding-window in-memory rate limiter (for single-node & dev; note in
// SECURITY.md to pair with Redis/edge rate limiting in multi-instance clusters).
// =============================================================================

interface RateBucket {
  timestamps: number[];
}

const globalRateStore = globalThis as unknown as {
  __ffRateBuckets?: Map<string, RateBucket>;
};

const buckets: Map<string, RateBucket> = globalRateStore.__ffRateBuckets ?? new Map();
globalRateStore.__ffRateBuckets = buckets;

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAtMs: number;
}

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  const cutoff = now - windowMs;
  const bucket = buckets.get(key) ?? { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((t) => t > cutoff);

  if (bucket.timestamps.length >= limit) {
    const oldest = bucket.timestamps[0] ?? now;
    buckets.set(key, bucket);
    return {
      allowed: false,
      remaining: 0,
      resetAtMs: oldest + windowMs,
    };
  }

  bucket.timestamps.push(now);
  buckets.set(key, bucket);

  // Opportunistic pruning to prevent unbounded growth
  if (buckets.size > 5000) {
    for (const [k, v] of buckets.entries()) {
      if (v.timestamps.every((t) => t <= cutoff)) {
        buckets.delete(k);
      }
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, limit - bucket.timestamps.length),
    resetAtMs: now + windowMs,
  };
}

export function sanitizeFilename(name: string): string {
  const base = name.split(/[/\\]/).pop() || 'file';
  return base
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/_+/g, '_')
    .replace(/\.{2,}/g, '.')
    .slice(0, 120);
}

export function safeErrorMessage(error: unknown, fallback = 'An unexpected error occurred.'): string {
  if (process.env.NODE_ENV !== 'production' && error instanceof Error) {
    return error.message;
  }
  return fallback;
}
