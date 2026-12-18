import { NextResponse } from "next/server";

interface TokenBucket {
  tokens: number;
  lastRefillMs: number;
}

const buckets = new Map<string, TokenBucket>();
let opCount = 0;

function cleanupStaleBuckets(now: number) {
  opCount += 1;
  if (opCount % 100 !== 0 && buckets.size <= 500) return;

  const staleThresholdMs = 10 * 60 * 1000;
  for (const [key, bucket] of buckets.entries()) {
    if (now - bucket.lastRefillMs > staleThresholdMs) {
      buckets.delete(key);
    }
  }
}

export interface TokenBucketOptions {
  key: string;
  capacity: number;
  refillTokensPerSecond: number;
}

export interface TokenBucketResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * Token Bucket rate limiter with smooth continuous refill and bounded memory cleanup.
 */
export function consumeTokenBucket({
  key,
  capacity,
  refillTokensPerSecond,
}: TokenBucketOptions): TokenBucketResult {
  const now = Date.now();
  cleanupStaleBuckets(now);

  const existing = buckets.get(key);
  let tokens = existing ? existing.tokens : capacity;
  const lastRefillMs = existing ? existing.lastRefillMs : now;

  const elapsedSeconds = Math.max(0, (now - lastRefillMs) / 1000);
  tokens = Math.min(capacity, tokens + elapsedSeconds * refillTokensPerSecond);

  if (tokens >= 1) {
    tokens -= 1;
    buckets.set(key, { tokens, lastRefillMs: now });
    return {
      allowed: true,
      remaining: Math.floor(tokens),
      retryAfterSeconds: 0,
    };
  }

  buckets.set(key, { tokens, lastRefillMs: now });
  const retryAfterSeconds = Math.max(
    1,
    Math.ceil((1 - tokens) / refillTokensPerSecond)
  );
  return {
    allowed: false,
    remaining: 0,
    retryAfterSeconds,
  };
}

/**
 * Extracts client IP safely from proxy headers (prefers x-real-ip or rightmost x-forwarded-for).
 */
export function getClientIp(headers: Headers): string {
  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const parts = forwarded
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length > 0) {
      return parts[parts.length - 1];
    }
  }
  return "unknown";
}

export function rateLimitExceededResponse(retryAfterSeconds: number) {
  return NextResponse.json(
    {
      error: `Too many requests. Please wait ${retryAfterSeconds} seconds before trying again.`,
    },
    {
      status: 429,
      headers: {
        "Retry-After": String(retryAfterSeconds),
        "X-RateLimit-Remaining": "0",
      },
    }
  );
}
