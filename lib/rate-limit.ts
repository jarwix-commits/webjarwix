type RateLimiterOptions = {
  windowMs: number;
  maxRequests: number;
};

const MAX_BUCKET_ENTRIES = 5000;
const requests = new Map<string, { count: number; expiresAt: number }>();

/** Extracts the client IP from trusted platform/proxy headers with bounded length. */
export function getClientIp(req: Request): string {
  const candidates = [
    req.headers.get("x-nf-client-connection-ip"),
    req.headers.get("cf-connecting-ip"),
    req.headers.get("x-real-ip"),
    req.headers.get("x-forwarded-for")?.split(",")[0],
  ];

  for (const raw of candidates) {
    const cleaned = raw?.trim();
    if (cleaned) return cleaned.slice(0, 64);
  }
  return "unknown";
}

/** Sliding fixed-window in-memory rate limiter keyed by namespace + client identifier. */
export function rateLimit(key: string, options: RateLimiterOptions) {
  const now = Date.now();
  const record = requests.get(key);

  if (requests.size > MAX_BUCKET_ENTRIES) {
    for (const [entryKey, value] of requests.entries()) {
      if (value.expiresAt < now || requests.size > MAX_BUCKET_ENTRIES) {
        requests.delete(entryKey);
      }
    }
  }

  if (!record || record.expiresAt < now) {
    requests.set(key, {
      count: 1,
      expiresAt: now + options.windowMs,
    });
    return { success: true };
  }

  if (record.count >= options.maxRequests) {
    return { success: false };
  }

  record.count += 1;
  requests.set(key, record);
  return { success: true };
}
