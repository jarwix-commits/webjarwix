import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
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

/** Validates that a local media path exists under public/, uses /api/media/<slug>, or uses an http(s) URL. */
export function isValidMediaUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/api/media/")) {
    return /^\/api\/media\/[a-z0-9._-]+$/i.test(trimmed);
  }
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    const resolved = path.resolve(process.cwd(), "public", trimmed.slice(1));
    const publicRoot = path.resolve(process.cwd(), "public");
    if (!resolved.startsWith(publicRoot + path.sep)) return false;
    return fs.existsSync(resolved);
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

/** Verifies media URL safety plus DB existence for /api/media/<slug> assets. */
export async function verifyMediaUrlExists(url: string): Promise<boolean> {
  const trimmed = url.trim();
  if (!isValidMediaUrl(trimmed)) return false;
  if (!trimmed.startsWith("/api/media/")) return true;
  if (!isDatabaseConfigured()) return false;
  const slug = trimmed.slice("/api/media/".length);
  const found = await prisma.mediaAsset.findUnique({
    where: { slug },
    select: { id: true },
  });
  return Boolean(found);
}

/** Lists uploaded database media assets exposed under /api/media/<slug>. */
export async function getUploadedMediaAssets() {
  if (!isDatabaseConfigured()) return [];
  try {
    const rows = await prisma.mediaAsset.findMany({
      select: {
        slug: true,
        mimeType: true,
        sizeBytes: true,
        alt: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: [{ createdAt: "desc" }],
    });
    return rows.map((row) => ({
      ...row,
      url: `/api/media/${row.slug}`,
    }));
  } catch (err) {
    console.error("[cms/getUploadedMediaAssets]", err);
    return [];
  }
}

/** Prisma filter guaranteeing only published and non-future-scheduled items match. */
export function livePublishedWhere() {
  return {
    status: "PUBLISHED" as const,
    OR: [{ publishedAt: null }, { publishedAt: { lte: new Date() } }],
  };
}

/** Resolves an active HTTP redirect rule for a request path, if configured. */
export async function getActiveRedirect(sourcePath: string) {
  if (!isDatabaseConfigured()) return null;
  const clean = sourcePath.trim().replace(/^\/+|\/+$/g, "");
  if (!clean) return null;
  try {
    return await prisma.redirect.findFirst({
      where: { source: `/${clean}`, active: true },
    });
  } catch (err) {
    console.error(`[cms/getActiveRedirect:${clean}]`, err);
    return null;
  }
}

/** Builds clean OpenGraph image list prioritizing explicit ogImage -> cover -> dynamic /api/og. */
export function buildPageOgImages(params: {
  ogImage?: string | null;
  fallbackImage?: string | null;
  title: string;
  subtitle?: string | null;
  badge?: string | null;
}) {
  if (params.ogImage) return [{ url: params.ogImage }];
  if (params.fallbackImage) return [{ url: params.fallbackImage }];
  const sp = new URLSearchParams({ title: params.title.slice(0, 120) });
  if (params.subtitle) sp.set("subtitle", params.subtitle.slice(0, 180));
  if (params.badge) sp.set("badge", params.badge.slice(0, 50));
  return [{ url: `/api/og?${sp.toString()}`, width: 1200, height: 630 }];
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
  } catch (err) {
    console.error(`[cms/getSiteSection:${key}]`, err);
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
  } catch (err) {
    console.error("[cms/getServices]", err);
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
    } catch (err) {
      console.error(`[cms/getServiceBySlug:${slug}]`, err);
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
  } catch (err) {
    console.error("[cms/getPortfolioProjects]", err);
    return [];
  }
}

/** Fetches published blog posts ordered newest first (respecting scheduled publishedAt). */
export async function getPublishedPosts(category?: string) {
  if (!isDatabaseConfigured()) return [];
  try {
    return await prisma.post.findMany({
      where: {
        ...livePublishedWhere(),
        ...(category ? { category } : {}),
      },
      orderBy: [{ featured: "desc" }, { publishedAt: "desc" }, { createdAt: "desc" }],
    });
  } catch (err) {
    console.error("[cms/getPublishedPosts]", err);
    return [];
  }
}

/** Fetches a single published blog post by slug (excluding future-scheduled posts). */
export async function getPostBySlug(slug: string) {
  if (!isDatabaseConfigured()) return null;
  try {
    return await prisma.post.findFirst({
      where: { slug, ...livePublishedWhere() },
    });
  } catch (err) {
    console.error(`[cms/getPostBySlug:${slug}]`, err);
    return null;
  }
}

/** Fetches a blog post regardless of status for HMAC-verified draft previews. */
export async function getPostForPreviewBySlug(slug: string) {
  if (!isDatabaseConfigured()) return null;
  try {
    return await prisma.post.findUnique({ where: { slug } });
  } catch (err) {
    console.error(`[cms/getPostForPreviewBySlug:${slug}]`, err);
    return null;
  }
}

/** Lists CMS dynamic collections (e.g. products, courses, landing pages). */
export async function getCollections(options?: {
  includeUnpublished?: boolean;
}) {
  if (!isDatabaseConfigured()) return [];
  const includeUnpublished = options?.includeUnpublished ?? false;
  try {
    return await prisma.collection.findMany({
      where: includeUnpublished ? undefined : { published: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
  } catch (err) {
    console.error("[cms/getCollections]", err);
    return [];
  }
}

/** Fetches a single collection by slug. */
export async function getCollectionBySlug(
  slug: string,
  options?: { includeUnpublished?: boolean }
) {
  if (!isDatabaseConfigured()) return null;
  const includeUnpublished = options?.includeUnpublished ?? false;
  try {
    const col = await prisma.collection.findUnique({ where: { slug } });
    if (!col) return null;
    if (!includeUnpublished && !col.published) return null;
    return col;
  } catch (err) {
    console.error(`[cms/getCollectionBySlug:${slug}]`, err);
    return null;
  }
}

/** Fetches all published items inside a collection ordered featured -> sortOrder -> newest. */
export async function getPublishedCollectionItems(collectionSlug: string) {
  if (!isDatabaseConfigured()) return [];
  try {
    return await prisma.collectionItem.findMany({
      where: {
        collection: { slug: collectionSlug, published: true },
        ...livePublishedWhere(),
      },
      orderBy: [
        { featured: "desc" },
        { sortOrder: "asc" },
        { publishedAt: "desc" },
        { createdAt: "desc" },
      ],
    });
  } catch (err) {
    console.error(`[cms/getPublishedCollectionItems:${collectionSlug}]`, err);
    return [];
  }
}

/** Fetches a single published collection item by collection slug and item slug. */
export async function getCollectionItemBySlug(
  collectionSlug: string,
  itemSlug: string
) {
  if (!isDatabaseConfigured()) return null;
  try {
    return await prisma.collectionItem.findFirst({
      where: {
        slug: itemSlug,
        ...livePublishedWhere(),
        collection: { slug: collectionSlug, published: true },
      },
      include: { collection: true },
    });
  } catch (err) {
    console.error(
      `[cms/getCollectionItemBySlug:${collectionSlug}/${itemSlug}]`,
      err
    );
    return null;
  }
}

/** Fetches a collection item regardless of status for HMAC-verified draft previews. */
export async function getCollectionItemForPreviewBySlug(
  collectionSlug: string,
  itemSlug: string
) {
  if (!isDatabaseConfigured()) return null;
  try {
    return await prisma.collectionItem.findFirst({
      where: {
        slug: itemSlug,
        collection: { slug: collectionSlug },
      },
      include: { collection: true },
    });
  } catch (err) {
    console.error(
      `[cms/getCollectionItemForPreviewBySlug:${collectionSlug}/${itemSlug}]`,
      err
    );
    return null;
  }
}

/** Fetches published standalone custom pages ordered by sortOrder then creation. */
export async function getPublishedCustomPages() {
  if (!isDatabaseConfigured()) return [];
  try {
    return await prisma.customPage.findMany({
      where: livePublishedWhere(),
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
  } catch (err) {
    console.error("[cms/getPublishedCustomPages]", err);
    return [];
  }
}

/** Fetches a single published custom page by route path slug (e.g. 'notification' or 'offers/q4'). */
export async function getCustomPageBySlug(slug: string) {
  if (!isDatabaseConfigured()) return null;
  try {
    return await prisma.customPage.findFirst({
      where: { slug, ...livePublishedWhere() },
    });
  } catch (err) {
    console.error(`[cms/getCustomPageBySlug:${slug}]`, err);
    return null;
  }
}

/** Fetches a custom page regardless of status for HMAC-verified draft previews. */
export async function getCustomPageForPreviewBySlug(slug: string) {
  if (!isDatabaseConfigured()) return null;
  try {
    return await prisma.customPage.findUnique({ where: { slug } });
  } catch (err) {
    console.error(`[cms/getCustomPageForPreviewBySlug:${slug}]`, err);
    return null;
  }
}

// ─── SEO, Canonicals & Hierarchy Helpers ─────────────────────────────────────

export interface BreadcrumbItem {
  label: string;
  path: string;
}

const KNOWN_ROUTE_LABELS: Record<string, string> = {
  "/": "Home",
  "/about": "About",
  "/services": "Services",
  "/portfolio": "Portfolio",
  "/blog": "Blog",
  "/contact": "Contact",
  "/privacy": "Privacy Policy",
  "/terms": "Terms of Service",
  "/cookies": "Cookie Policy",
};

/** Returns canonical production base URL without trailing slash. */
export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://jarwix.com").replace(/\/+$/, "");
}

/** Normalizes any route path to '/' or lowercase '/segment/subsegment'. */
export function normalizeRoutePath(rawPath: string): string {
  const clean = rawPath.split(/[?#]/)[0]?.trim() ?? "";
  if (!clean || clean === "/") return "/";
  const withLeadingSlash = clean.startsWith("/") ? clean : `/${clean}`;
  const collapsed = withLeadingSlash.replace(/\/{2,}/g, "/").replace(/\/+$/, "");
  return collapsed ? collapsed.toLowerCase() : "/";
}

function segmentToLabel(routePath: string): string {
  const known = KNOWN_ROUTE_LABELS[routePath];
  if (known) return known;
  const segment = routePath.split("/").filter(Boolean).pop() || "Page";
  return segment
    .split("-")
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ""))
    .join(" ");
}

/** Fetches per-route SEO/hierarchy override if configured in DB. */
export async function getSeoOverride(rawPath: string) {
  if (!isDatabaseConfigured()) return null;
  const normalized = normalizeRoutePath(rawPath);
  try {
    return await prisma.seoOverride.findUnique({ where: { path: normalized } });
  } catch (err) {
    console.error(`[cms/getSeoOverride:${normalized}]`, err);
    return null;
  }
}

/** Lists all configured route SEO overrides ordered by path. */
export async function getAllSeoOverrides() {
  if (!isDatabaseConfigured()) return [];
  try {
    return await prisma.seoOverride.findMany({ orderBy: { path: "asc" } });
  } catch (err) {
    console.error("[cms/getAllSeoOverrides]", err);
    return [];
  }
}

/** Resolves breadcrumb trail using configured SeoOverride parentPath links or URL segments. */
export async function resolveBreadcrumbTrail(params: {
  path: string;
  currentLabel?: string | null;
  seoOverride?: Awaited<ReturnType<typeof getSeoOverride>>;
}): Promise<BreadcrumbItem[]> {
  const normalizedPath = normalizeRoutePath(params.path);
  const allOverrides = await getAllSeoOverrides();
  const byPath = new Map(allOverrides.map((row) => [row.path, row]));
  if (params.seoOverride) {
    byPath.set(params.seoOverride.path, params.seoOverride);
  }

  if (normalizedPath === "/") {
    const homeRow = byPath.get("/");
    return [{ label: homeRow?.breadcrumbLabel || "Home", path: "/" }];
  }

  const trail: BreadcrumbItem[] = [];
  const visited = new Set<string>();
  let cursor: string | null = normalizedPath;

  for (let depth = 0; depth < 8 && cursor; depth++) {
    if (visited.has(cursor)) break;
    visited.add(cursor);

    const row = byPath.get(cursor);
    if (cursor === "/") {
      trail.unshift({ label: row?.breadcrumbLabel || "Home", path: "/" });
      break;
    }

    const label =
      cursor === normalizedPath
        ? row?.breadcrumbLabel?.trim() || params.currentLabel?.trim() || segmentToLabel(cursor)
        : row?.breadcrumbLabel?.trim() || segmentToLabel(cursor);

    trail.unshift({ label, path: cursor });

    if (row?.parentPath) {
      cursor = normalizeRoutePath(row.parentPath);
    } else if (cursor.lastIndexOf("/") > 0) {
      cursor = cursor.slice(0, cursor.lastIndexOf("/")) || "/";
    } else {
      cursor = "/";
    }
  }

  if (trail[0]?.path !== "/") {
    const homeRow = byPath.get("/");
    trail.unshift({ label: homeRow?.breadcrumbLabel || "Home", path: "/" });
  }

  return trail;
}

/** Generates Schema.org BreadcrumbList JSON-LD payload from resolved trail. */
export function buildBreadcrumbJsonLd(trail: BreadcrumbItem[]) {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.label,
      item: item.path === "/" ? siteUrl : `${siteUrl}${item.path}`,
    })),
  };
}

/** Builds Next.js Metadata with explicit canonical, robots, OpenGraph, and Twitter tags merged with SeoOverride. */
export async function buildRouteMetadata(params: {
  path: string;
  fallbackTitle: string;
  fallbackDescription: string;
  fallbackOgImages?: { url: string; width?: number; height?: number }[];
  ogImage?: string | null;
  fallbackImage?: string | null;
  badge?: string | null;
  openGraphType?: "website" | "article";
  publishedTime?: string | null;
  modifiedTime?: string | null;
  authors?: string[];
  override?: Awaited<ReturnType<typeof getSeoOverride>>;
}): Promise<Metadata> {
  const siteUrl = getSiteUrl();
  const normalizedPath = normalizeRoutePath(params.path);
  const override =
    params.override !== undefined ? params.override : await getSeoOverride(normalizedPath);

  const title = override?.seoTitle?.trim() || params.fallbackTitle;
  const description = override?.seoDescription?.trim() || params.fallbackDescription;

  const rawCanonical = override?.canonicalUrl?.trim();
  const canonical = rawCanonical
    ? /^https?:\/\//i.test(rawCanonical)
      ? rawCanonical
      : rawCanonical === "/"
        ? siteUrl
        : `${siteUrl}${normalizeRoutePath(rawCanonical)}`
    : normalizedPath === "/"
      ? siteUrl
      : `${siteUrl}${normalizedPath}`;

  const images = override?.ogImage
    ? [{ url: override.ogImage }]
    : params.fallbackOgImages?.length
      ? params.fallbackOgImages
      : buildPageOgImages({
          ogImage: params.ogImage,
          fallbackImage: params.fallbackImage,
          title,
          subtitle: description,
          badge: params.badge,
        });

  const openGraph: Metadata["openGraph"] =
    params.openGraphType === "article"
      ? {
          type: "article",
          title,
          description,
          url: canonical,
          images,
          publishedTime: params.publishedTime ?? undefined,
          modifiedTime: params.modifiedTime ?? undefined,
          authors: params.authors?.length ? params.authors : undefined,
        }
      : {
          type: "website",
          title,
          description,
          url: canonical,
          images,
        };

  return {
    title,
    description,
    alternates: { canonical },
    ...(override?.noIndex || override?.noFollow
      ? {
          robots: {
            index: !override.noIndex,
            follow: !override.noFollow,
          },
        }
      : {}),
    openGraph,
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: images.map((img) => img.url),
    },
  };
}

/** Builds Schema.org Organization + WebSite JSON-LD nodes for the home page. */
export function buildOrganizationAndWebsiteJsonLd(params: {
  seo: SiteSectionMap["site.seo"];
  nav?: SiteSectionMap["site.nav"];
  footer?: SiteSectionMap["site.footer"];
}) {
  const siteUrl = getSiteUrl();
  const logoPath = params.seo.ogLogoPath || "/logo.png";
  const logoUrl = /^https?:\/\//i.test(logoPath)
    ? logoPath
    : `${siteUrl}${logoPath.startsWith("/") ? logoPath : `/${logoPath}`}`;
  const sameAs = (params.footer?.socials ?? [])
    .map((s) => s.href)
    .filter((href) => /^https?:\/\//i.test(href));

  return [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: params.seo.siteName,
      url: siteUrl,
      logo: logoUrl,
      ...(params.nav?.contactEmail ? { email: params.nav.contactEmail } : {}),
      ...(sameAs.length ? { sameAs } : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: params.seo.siteName,
      description: params.seo.defaultDescription,
      publisher: { "@id": `${siteUrl}/#organization` },
    },
  ];
}

/** Builds a WebPage (or override jsonLdType) JSON-LD node for a route. */
export function buildWebPageJsonLd(params: {
  path: string;
  name: string;
  description: string;
  defaultType?: string;
  override?: Awaited<ReturnType<typeof getSeoOverride>>;
}) {
  const siteUrl = getSiteUrl();
  const normalizedPath = normalizeRoutePath(params.path);
  const url = normalizedPath === "/" ? siteUrl : `${siteUrl}${normalizedPath}`;
  return {
    "@context": "https://schema.org",
    "@type": params.override?.jsonLdType || params.defaultType || "WebPage",
    "@id": `${url}/#webpage`,
    url,
    name: params.override?.seoTitle?.trim() || params.name,
    description: params.override?.seoDescription?.trim() || params.description,
    isPartOf: { "@id": `${siteUrl}/#website` },
  };
}

/** Loads shared Navbar & Footer CMS config plus published services and nav/footer collections/pages. */
export async function getSiteChrome() {
  const [nav, footer, services, collections, customPages] = await Promise.all([
    getSiteSection("site.nav"),
    getSiteSection("site.footer"),
    getServices(),
    getCollections(),
    getPublishedCustomPages(),
  ]);

  const dynamicNavItems = [
    ...collections
      .filter((c) => c.showInNav)
      .map((c) => ({
        label: c.title,
        href: `/${c.slug}`,
        sortOrder: c.sortOrder,
      })),
    ...customPages
      .filter((p) => p.showInNav)
      .map((p) => ({
        label: p.navLabel?.trim() || p.title,
        href: `/${p.slug}`,
        sortOrder: p.sortOrder,
      })),
  ]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .filter(
      (item) =>
        !nav.links.some(
          (l) =>
            l.href === item.href ||
            l.children?.some((child) => child.href === item.href)
        )
    )
    .map(({ label, href }) => ({ label, href }));

  const dynamicFooterItems = [
    ...collections
      .filter((c) => c.showInFooter)
      .map((c) => ({
        label: c.title,
        href: `/${c.slug}`,
        sortOrder: c.sortOrder,
      })),
    ...customPages
      .filter((p) => p.showInFooter)
      .map((p) => ({
        label: p.navLabel?.trim() || p.title,
        href: `/${p.slug}`,
        sortOrder: p.sortOrder,
      })),
  ]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .filter((item) => !footer.navLinks.some((l) => l.href === item.href))
    .map(({ label, href }) => ({ label, href }));

  return {
    nav: {
      ...nav,
      links: [...nav.links, ...dynamicNavItems] as SiteSectionMap["site.nav"]["links"],
    },
    footer: {
      ...footer,
      navLinks: [...footer.navLinks, ...dynamicFooterItems] as SiteSectionMap["site.footer"]["navLinks"],
    },
    serviceLinks: services.map((s) => ({
      label: s.title,
      href: `/services/${s.slug}`,
    })),
    services,
    collections,
    customPages,
  };
}
