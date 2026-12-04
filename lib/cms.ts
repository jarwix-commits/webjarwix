import fs from "node:fs";
import path from "node:path";
import { prisma, isDatabaseConfigured } from "./prisma";
import { DEFAULT_SECTIONS, DEFAULT_SERVICES } from "./cms-defaults";
import {
  SECTION_REGISTRY,
  ServiceContentSchema,
  type ServiceContent,
  type ServiceIconName,
  type SiteSectionKey,
  type SiteSectionMap,
} from "./cms-schemas";

const WEBP_MEDIA_DIR = path.join(process.cwd(), "public", "generated_image", "webp");

/** Lists available local WebP assets for portfolio, services, and blog cards. */
export function getLocalMediaAssets(): string[] {
  try {
    if (!fs.existsSync(WEBP_MEDIA_DIR)) return [];
    return fs
      .readdirSync(WEBP_MEDIA_DIR)
      .filter((f) => /\.(webp|png|jpe?g|svg)$/i.test(f))
      .sort()
      .map((f) => `/generated_image/webp/${f}`);
  } catch {
    return [];
  }
}

/** Validates that a local media path exists under public/ or uses an http(s) URL. */
export function isValidMediaUrl(url: string): boolean {
  if (/^https?:\/\//i.test(url)) return true;
  if (!url.startsWith("/")) return false;
  const resolved = path.resolve(process.cwd(), "public", url.slice(1));
  const publicRoot = path.resolve(process.cwd(), "public");
  if (!resolved.startsWith(publicRoot + path.sep)) return false;
  return fs.existsSync(resolved);
}

/** Fetches a single CMS site section from Postgres with resilient schema-validated fallback. */
export async function getSiteSection<K extends SiteSectionKey>(
  key: K
): Promise<SiteSectionMap[K]> {
  const fallback = DEFAULT_SECTIONS[key];
  if (!isDatabaseConfigured()) return fallback;

  try {
    const row = await prisma.siteSection.findUnique({ where: { key } });
    if (!row || !row.published) return fallback;

    const merged = {
      ...fallback,
      ...(typeof row.content === "object" && row.content !== null ? row.content : {}),
    };
    const parsed = SECTION_REGISTRY[key].schema.safeParse(merged);
    if (!parsed.success) return fallback;
    return parsed.data as SiteSectionMap[K];
  } catch {
    return fallback;
  }
}

/** Converts a Prisma Service row into the normalized ServiceContent shape. */
function mapServiceRow(row: {
  slug: string;
  number: string;
  title: string;
  tagline: string;
  description: string;
  iconName: string;
  color: string;
  heroImage: string;
  cardImage: string;
  homeItems: unknown;
  offerings: unknown;
  overviewStat: unknown;
  what: unknown;
  includes: unknown;
  results: unknown;
  faqs: unknown;
  seoTitle: string | null;
  seoDescription: string | null;
  sortOrder: number;
  published: boolean;
}): ServiceContent {
  const candidate = {
    slug: row.slug,
    number: row.number,
    title: row.title,
    tagline: row.tagline,
    description: row.description,
    iconName: row.iconName as ServiceIconName,
    color: row.color,
    heroImage: row.heroImage,
    cardImage: row.cardImage,
    homeItems: row.homeItems,
    offerings: row.offerings,
    overviewStat: row.overviewStat,
    what: row.what,
    includes: row.includes,
    results: row.results,
    faqs: row.faqs,
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    sortOrder: row.sortOrder,
    published: row.published,
  };

  const parsed = ServiceContentSchema.safeParse(candidate);
  if (parsed.success) return parsed.data;

  const fallback = DEFAULT_SERVICES.find((s) => s.slug === row.slug);
  if (fallback) return fallback;
  throw new Error(`Invalid service record for slug "${row.slug}"`);
}

/** Lists CMS services, falling back to DEFAULT_SERVICES when the database is unconfigured or empty. */
export async function getServices(options?: {
  includeUnpublished?: boolean;
}): Promise<ServiceContent[]> {
  const includeUnpublished = options?.includeUnpublished ?? false;
  if (!isDatabaseConfigured()) {
    return includeUnpublished
      ? DEFAULT_SERVICES
      : DEFAULT_SERVICES.filter((s) => s.published);
  }

  try {
    const rows = await prisma.service.findMany({
      where: includeUnpublished ? undefined : { published: true },
      orderBy: [{ sortOrder: "asc" }, { number: "asc" }],
    });
    if (rows.length === 0) {
      return includeUnpublished
        ? DEFAULT_SERVICES
        : DEFAULT_SERVICES.filter((s) => s.published);
    }
    return rows.map(mapServiceRow);
  } catch {
    return includeUnpublished
      ? DEFAULT_SERVICES
      : DEFAULT_SERVICES.filter((s) => s.published);
  }
}

/** Fetches a single published service by slug, falling back to defaults. */
export async function getServiceBySlug(
  slug: string,
  options?: { includeUnpublished?: boolean }
): Promise<ServiceContent | null> {
  const includeUnpublished = options?.includeUnpublished ?? false;
  if (isDatabaseConfigured()) {
    try {
      const row = await prisma.service.findUnique({ where: { slug } });
      if (row) {
        if (!includeUnpublished && !row.published) return null;
        return mapServiceRow(row);
      }
    } catch {
      // Fall through to defaults
    }
  }
  const fallback = DEFAULT_SERVICES.find((s) => s.slug === slug);
  if (!fallback) return null;
  if (!includeUnpublished && !fallback.published) return null;
  return fallback;
}

/** Fetches portfolio projects safely when DB may not be configured during static builds. */
export async function getPortfolioProjects() {
  if (!isDatabaseConfigured()) return [];
  try {
    return await prisma.project.findMany({
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    });
  } catch {
    return [];
  }
}

/** Fetches published blog posts ordered newest first. */
export async function getPublishedPosts(category?: string) {
  if (!isDatabaseConfigured()) return [];
  try {
    return await prisma.post.findMany({
      where: {
        status: "PUBLISHED",
        ...(category ? { category } : {}),
      },
      orderBy: [{ featured: "desc" }, { publishedAt: "desc" }, { createdAt: "desc" }],
    });
  } catch {
    return [];
  }
}

/** Fetches a single published blog post by slug. */
export async function getPostBySlug(slug: string) {
  if (!isDatabaseConfigured()) return null;
  try {
    const post = await prisma.post.findUnique({ where: { slug } });
    if (!post || post.status !== "PUBLISHED") return null;
    return post;
  } catch {
    return null;
  }
}
