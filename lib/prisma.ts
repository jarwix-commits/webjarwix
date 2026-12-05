import fs from "node:fs";
import type { ConnectionOptions } from "node:tls";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { Prisma, PrismaClient } from "@/app/generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  prismaPool: Pool | undefined;
  prismaUrl: string | undefined;
};

const EXPECTED_MODEL_DELEGATES = Object.keys(Prisma.ModelName).map(
  (name) => `${name[0].toLowerCase()}${name.slice(1)}`
);

function hasAllExpectedDelegates(client: PrismaClient | undefined): boolean {
  if (!client) return false;
  const record = client as unknown as Record<
    string,
    { findMany?: unknown } | undefined
  >;
  return EXPECTED_MODEL_DELEGATES.every(
    (delegateName) => typeof record[delegateName]?.findMany === "function"
  );
}

/** Returns true when a database connection string is available at runtime. */
export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

function resolveSslConfig(dbUrl: URL): ConnectionOptions | undefined {
  const isLocalHost =
    dbUrl.hostname === "localhost" || dbUrl.hostname === "127.0.0.1";
  const sslMode = dbUrl.searchParams.get("sslmode")?.toLowerCase();
  if (isLocalHost || sslMode === "disable") return undefined;

  const caEnv = process.env.DATABASE_SSL_CA?.trim();
  const caPath = process.env.DATABASE_SSL_CA_PATH?.trim();
  const ca = caEnv
    ? caEnv.replace(/\\n/g, "\n")
    : caPath && fs.existsSync(caPath)
      ? fs.readFileSync(caPath, "utf8")
      : undefined;

  const strictExplicit =
    Boolean(ca) ||
    sslMode === "verify-full" ||
    sslMode === "verify-ca" ||
    process.env.DATABASE_SSL_REJECT_UNAUTHORIZED === "true";

  // Note: Supabase direct Postgres uses a private root CA; set DATABASE_SSL_CA (or DATABASE_SSL_CA_PATH)
  // to enable strict chain verification (`rejectUnauthorized: true`).
  return {
    ...(ca ? { ca } : {}),
    rejectUnauthorized: strictExplicit,
  };
}

function createPrismaClient(): { client: PrismaClient; pool: Pool } {
  const dbUrlString = process.env.DATABASE_URL?.trim();
  if (!dbUrlString) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const dbUrl = new URL(dbUrlString);
  const pool = new Pool({
    user: decodeURIComponent(dbUrl.username),
    password: decodeURIComponent(dbUrl.password),
    host: dbUrl.hostname,
    port: dbUrl.port ? parseInt(dbUrl.port, 10) : 5432,
    database: dbUrl.pathname.slice(1),
    ssl: resolveSslConfig(dbUrl),
  });
  const adapter = new PrismaPg(pool);
  return { client: new PrismaClient({ adapter }), pool };
}

function getPrismaInstance(): PrismaClient {
  const currentUrl = process.env.DATABASE_URL?.trim();
  const existing = globalForPrisma.prisma;
  if (
    existing &&
    globalForPrisma.prismaUrl === currentUrl &&
    hasAllExpectedDelegates(existing)
  ) {
    return existing;
  }

  const previousPool = globalForPrisma.prismaPool;
  globalForPrisma.prisma = undefined;
  globalForPrisma.prismaPool = undefined;
  globalForPrisma.prismaUrl = undefined;
  if (existing) {
    void existing.$disconnect().catch(() => {});
  }
  if (previousPool) {
    void previousPool.end().catch(() => {});
  }
  const created = createPrismaClient();
  globalForPrisma.prisma = created.client;
  globalForPrisma.prismaPool = created.pool;
  globalForPrisma.prismaUrl = currentUrl;
  return created.client;
}

export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    if (prop === "then" || prop === "$$typeof" || prop === Symbol.toStringTag) {
      return undefined;
    }
    const client = getPrismaInstance();
    const value = Reflect.get(client, prop, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
