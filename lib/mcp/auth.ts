import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { getClientIp, rateLimit } from "@/lib/rate-limit";

export type AuthCheckResult =
  | { ok: true }
  | { ok: false; status: number; message: string };

/** Computes a deterministic SHA-256 hex digest for API key or session token storage/comparison. */
export function sha256Hex(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

function sha256(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

/** Verifies Bearer / x-mcp-api-key header against MCP_API_KEY using constant-time comparison. */
export function verifyMcpApiKey(req: Request): AuthCheckResult {
  const configuredKey = process.env.MCP_API_KEY?.trim();
  if (!configuredKey) {
    return {
      ok: false,
      status: 503,
      message: "MCP_API_KEY is not configured on this server.",
    };
  }

  const authHeader = req.headers.get("authorization") ?? "";
  const bearerToken = authHeader.toLowerCase().startsWith("bearer ")
    ? authHeader.slice(7).trim()
    : "";
  const headerToken = req.headers.get("x-mcp-api-key")?.trim() ?? "";
  const token = bearerToken || headerToken;

  if (!token) {
    return {
      ok: false,
      status: 401,
      message: "Missing Authorization: Bearer <MCP_API_KEY> header.",
    };
  }

  const valid = timingSafeEqual(sha256(token), sha256(configuredKey));
  if (!valid) {
    return {
      ok: false,
      status: 403,
      message: "Invalid MCP API key.",
    };
  }

  return { ok: true };
}

/** Applies rate limiting plus constant-time API key auth for protected MCP/webhook routes. */
export function guardMcpRequest(req: Request, namespace: string): AuthCheckResult {
  const ip = getClientIp(req);
  if (!rateLimit(`${namespace}-req:${ip}`, { windowMs: 60 * 1000, maxRequests: 180 }).success) {
    return { ok: false, status: 429, message: "Too many requests. Please slow down." };
  }

  const auth = verifyMcpApiKey(req);
  if (!auth.ok && (auth.status === 401 || auth.status === 403)) {
    const allowed = rateLimit(`${namespace}-fail:${ip}`, {
      windowMs: 15 * 60 * 1000,
      maxRequests: 15,
    }).success;
    if (!allowed) {
      return {
        ok: false,
        status: 429,
        message: "Too many invalid authentication attempts. Try again later.",
      };
    }
  }

  return auth;
}

/** Creates a scoped HMAC-SHA256 preview token tied to an entity kind, key, and expiration timestamp. */
export function createPreviewToken(
  kind: string,
  key: string,
  ttlSeconds = 7 * 24 * 60 * 60
): string | null {
  const secret = process.env.MCP_API_KEY?.trim();
  if (!secret || !kind || !key) return null;
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const sig = createHmac("sha256", secret)
    .update(`${kind}:${key}:${exp}`, "utf8")
    .digest("hex");
  return `${exp}.${sig}`;
}

/** Verifies a scoped HMAC-SHA256 preview token for a given entity kind and key. */
export function verifyPreviewToken(
  kind: string,
  key: string,
  token: string
): boolean {
  const secret = process.env.MCP_API_KEY?.trim();
  if (!secret || !kind || !key || !token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [expStr, sigHex] = parts;
  if (!/^\d+$/.test(expStr) || !/^[a-f0-9]{64}$/i.test(sigHex)) return false;

  const exp = Number(expStr);
  if (!Number.isSafeInteger(exp) || exp < Math.floor(Date.now() / 1000)) {
    return false;
  }

  const expectedHex = createHmac("sha256", secret)
    .update(`${kind}:${key}:${exp}`, "utf8")
    .digest("hex");
  return timingSafeEqual(sha256(sigHex.toLowerCase()), sha256(expectedHex));
}

/** Creates an HMAC-SHA256 preview token scoped to a blog post slug and expiration timestamp. */
export function createDraftPreviewToken(
  slug: string,
  ttlSeconds = 7 * 24 * 60 * 60
): string | null {
  return createPreviewToken("draft-preview", slug, ttlSeconds);
}

/** Verifies an HMAC-SHA256 preview token for a given blog post slug. */
export function verifyDraftPreviewToken(slug: string, token: string): boolean {
  return verifyPreviewToken("draft-preview", slug, token);
}
