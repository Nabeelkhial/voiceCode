interface TokenBucket {
  tokens: number;
  lastRefill: number;
}

const buckets = new Map<string, TokenBucket>();

const MAX_TOKENS = 60; // requests per window
const REFILL_RATE = 1; // tokens per second
const REFILL_INTERVAL_MS = 1000;

export function checkRateLimit(key: string): {
  allowed: boolean;
  remaining: number;
  retryAfterMs?: number;
} {
  const now = Date.now();
  let bucket = buckets.get(key);

  if (!bucket) {
    bucket = { tokens: MAX_TOKENS, lastRefill: now };
    buckets.set(key, bucket);
  }

  // Refill tokens based on elapsed time
  const elapsed = now - bucket.lastRefill;
  const refillTokens = Math.floor(elapsed / REFILL_INTERVAL_MS) * REFILL_RATE;

  if (refillTokens > 0) {
    bucket.tokens = Math.min(MAX_TOKENS, bucket.tokens + refillTokens);
    bucket.lastRefill = now;
  }

  if (bucket.tokens <= 0) {
    const retryAfterMs = REFILL_INTERVAL_MS - (elapsed % REFILL_INTERVAL_MS);
    return { allowed: false, remaining: 0, retryAfterMs };
  }

  bucket.tokens--;
  return { allowed: true, remaining: bucket.tokens };
}
