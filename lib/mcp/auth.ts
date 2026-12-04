import { createHash, timingSafeEqual } from "node:crypto";

export type AuthCheckResult =
  | { ok: true }
  | { ok: false; status: number; message: string };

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
