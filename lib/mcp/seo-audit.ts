import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  buildBreadcrumbJsonLd,
  getAllSeoOverrides,
  getSiteChrome,
  getSiteSection,
  getSiteUrl,
  normalizeRoutePath,
  type BreadcrumbItem,
} from "@/lib/cms";
import {
  blockHasRenderableHeading,
  PageBlockSchema,
  resolveCustomPageHeadingTags,
  type NavLinkSchema,
} from "@/lib/cms-schemas";

const BlocksListSchema = z.array(PageBlockSchema);

export interface AuditRouteEntry {
  path: string;
  kind:
    | "home"
    | "static"
    | "legal"
    | "service"
    | "blogPost"
    | "collection"
    | "collectionItem"
    | "customPage";
  label: string;
  isLive: boolean;
  status?: string;
  effectiveTitle: string;
  titleLength: number;
  effectiveDescription: string;
  descriptionLength: number;
  effectiveCanonical: string;
  isSelfCanonical: boolean;
  robots: { index: boolean; follow: boolean };
  hasSeoOverride: boolean;
  parentPath: string | null;
  breadcrumbs: BreadcrumbItem[];
  showBreadcrumbs: boolean;
  inSitemap: boolean;
  sitemapPriority: number;
  changeFrequency: string;
  jsonLdType: string;
  inHeaderNav: boolean;
  inFooterNav: boolean;
  activeRedirectDestination: string | null;
  customPageAudit?: {
    blockCount: number;
    h1Count: number;
    headings: Array<{
      index: number;
      blockType: string;
      resolvedTag: "h1" | "h2" | "h3";
      explicitTag: "h1" | "h2" | "h3" | null;
    }>;
  };
}

function segmentToFallbackLabel(routePath: string): string {
  const seg = routePath.split("/").filter(Boolean).pop() || "Page";
  return seg
    .split("-")
    .map((p) => (p ? p[0].toUpperCase() + p.slice(1) : ""))
    .join(" ");
}

function resolveBreadcrumbsInMemory(
  normalizedPath: string,
  currentLabel: string,
  overrideMap: Map<string, Awaited<ReturnType<typeof getAllSeoOverrides>>[number]>
): BreadcrumbItem[] {
  if (normalizedPath === "/") {
    const home = overrideMap.get("/");
    return [{ label: home?.breadcrumbLabel?.trim() || "Home", path: "/" }];
  }

  const trail: BreadcrumbItem[] = [];
  const visited = new Set<string>();
  let cursor: string | null = normalizedPath;

  for (let depth = 0; depth < 8 && cursor; depth++) {
    if (visited.has(cursor)) break;
    visited.add(cursor);

    const row = overrideMap.get(cursor);
    if (cursor === "/") {
      trail.unshift({ label: row?.breadcrumbLabel?.trim() || "Home", path: "/" });
      break;
    }

    const label =
      cursor === normalizedPath
        ? row?.breadcrumbLabel?.trim() || currentLabel || segmentToFallbackLabel(cursor)
        : row?.breadcrumbLabel?.trim() || segmentToFallbackLabel(cursor);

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
    const home = overrideMap.get("/");
    trail.unshift({ label: home?.breadcrumbLabel?.trim() || "Home", path: "/" });
  }

  return trail;
}

function collectNavHrefs(
  links: Array<z.infer<typeof NavLinkSchema>>
): Set<string> {
  const set = new Set<string>();
  for (const link of links) {
    if (link.href.startsWith("/")) set.add(normalizeRoutePath(link.href));
    for (const child of link.children ?? []) {
      if (child.href.startsWith("/")) set.add(normalizeRoutePath(child.href));
    }
  }
  return set;
}

function resolveEffectiveCanonical(
  siteUrl: string,
  normalizedPath: string,
  canonicalOverride?: string | null
): { effectiveCanonical: string; isSelfCanonical: boolean } {
  const selfCanonical = normalizedPath === "/" ? siteUrl : `${siteUrl}${normalizedPath}`;
  const raw = canonicalOverride?.trim();
  if (!raw) {
    return { effectiveCanonical: selfCanonical, isSelfCanonical: true };
  }
  const effectiveCanonical = /^https?:\/\//i.test(raw)
    ? raw
    : raw === "/"
      ? siteUrl
      : `${siteUrl}${normalizeRoutePath(raw)}`;
  return {
    effectiveCanonical,
    isSelfCanonical:
      effectiveCanonical.replace(/\/+$/, "").toLowerCase() ===
      selfCanonical.replace(/\/+$/, "").toLowerCase(),
  };
}

/** Collects full site SEO, canonical, heading, sitemap, and navigation audit data. */
export async function buildSiteSeoAuditReport(options?: {
  includeDrafts?: boolean;
}) {
  const includeDrafts = Boolean(options?.includeDrafts);
  const siteUrl = getSiteUrl();
  const now = new Date();

  const [seo, chrome, overrides, posts, collections, customPages, redirects] =
    await Promise.all([
      getSiteSection("site.seo"),
      getSiteChrome(),
      getAllSeoOverrides(),
      prisma.post.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.collection.findMany({
        include: { items: { orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] } },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      }),
      prisma.customPage.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] }),
      prisma.redirect.findMany({ where: { active: true } }),
    ]);

  const overrideMap = new Map(overrides.map((o) => [o.path, o]));
  const redirectMap = new Map(redirects.map((r) => [normalizeRoutePath(r.source), r.destination]));
  const headerHrefs = collectNavHrefs(chrome.nav.links);
  const footerHrefs = collectNavHrefs(chrome.footer.navLinks);
  for (const pol of chrome.footer.policies) {
    if (pol.href.startsWith("/")) footerHrefs.add(normalizeRoutePath(pol.href));
  }
  for (const srv of chrome.serviceLinks) {
    if (srv.href.startsWith("/")) footerHrefs.add(normalizeRoutePath(srv.href));
  }

  const routes: AuditRouteEntry[] = [];
  const knownPaths = new Set<string>();

  const pushRoute = (spec: {
    path: string;
    kind: AuditRouteEntry["kind"];
    label: string;
    isLive: boolean;
    status?: string;
    baseTitle: string;
    baseDescription: string;
    defaultPriority: number;
    defaultFrequency: string;
    defaultJsonLdType: string;
    customPageAudit?: AuditRouteEntry["customPageAudit"];
  }) => {
    const normalizedPath = normalizeRoutePath(spec.path);
    knownPaths.add(normalizedPath);
    if (!includeDrafts && !spec.isLive) return;

    const ov = overrideMap.get(normalizedPath);
    const effectiveTitle = ov?.seoTitle?.trim() || spec.baseTitle;
    const effectiveDescription = ov?.seoDescription?.trim() || spec.baseDescription;
    const { effectiveCanonical, isSelfCanonical } = resolveEffectiveCanonical(
      siteUrl,
      normalizedPath,
      ov?.canonicalUrl
    );
    const robots = {
      index: !(ov?.noIndex ?? false),
      follow: !(ov?.noFollow ?? false),
    };
    const breadcrumbs = resolveBreadcrumbsInMemory(
      normalizedPath,
      spec.label,
      overrideMap
    );

    routes.push({
      path: normalizedPath,
      kind: spec.kind,
      label: spec.label,
      isLive: spec.isLive,
      status: spec.status,
      effectiveTitle,
      titleLength: effectiveTitle.length,
      effectiveDescription,
      descriptionLength: effectiveDescription.length,
      effectiveCanonical,
      isSelfCanonical,
      robots,
      hasSeoOverride: Boolean(ov),
      parentPath: ov?.parentPath ?? (normalizedPath === "/" ? null : breadcrumbs[breadcrumbs.length - 2]?.path ?? "/"),
      breadcrumbs,
      showBreadcrumbs: Boolean(ov?.showBreadcrumbs),
      inSitemap: spec.isLive && !(ov?.excludeFromSitemap ?? false) && robots.index,
      sitemapPriority: ov?.sitemapPriority ?? spec.defaultPriority,
      changeFrequency: ov?.changeFrequency ?? spec.defaultFrequency,
      jsonLdType: ov?.jsonLdType ?? spec.defaultJsonLdType,
      inHeaderNav: headerHrefs.has(normalizedPath),
      inFooterNav: footerHrefs.has(normalizedPath),
      activeRedirectDestination: redirectMap.get(normalizedPath) ?? null,
      ...(spec.customPageAudit ? { customPageAudit: spec.customPageAudit } : {}),
    });
  };

  pushRoute({
    path: "/",
    kind: "home",
    label: "Home",
    isLive: true,
    baseTitle: seo.defaultTitle,
    baseDescription: seo.defaultDescription,
    defaultPriority: 1,
    defaultFrequency: "weekly",
    defaultJsonLdType: "WebSite",
  });

  const staticSpecs: Array<{
    path: string;
    kind: "static" | "legal";
    label: string;
    entry: { title: string; description: string };
    priority: number;
    frequency: string;
    jsonLdType: string;
  }> = [
    { path: "/about", kind: "static", label: "About", entry: seo.pages.about, priority: 0.8, frequency: "monthly", jsonLdType: "AboutPage" },
    { path: "/services", kind: "static", label: "Services", entry: seo.pages.services, priority: 0.9, frequency: "weekly", jsonLdType: "CollectionPage" },
    { path: "/portfolio", kind: "static", label: "Portfolio", entry: seo.pages.portfolio, priority: 0.8, frequency: "weekly", jsonLdType: "CollectionPage" },
    { path: "/blog", kind: "static", label: "Blog", entry: seo.pages.blog, priority: 0.8, frequency: "weekly", jsonLdType: "CollectionPage" },
    { path: "/contact", kind: "static", label: "Contact", entry: seo.pages.contact, priority: 0.7, frequency: "monthly", jsonLdType: "ContactPage" },
    { path: "/privacy", kind: "legal", label: "Privacy Policy", entry: seo.pages.privacy, priority: 0.3, frequency: "yearly", jsonLdType: "WebPage" },
    { path: "/terms", kind: "legal", label: "Terms of Service", entry: seo.pages.terms, priority: 0.3, frequency: "yearly", jsonLdType: "WebPage" },
    { path: "/cookies", kind: "legal", label: "Cookie Policy", entry: seo.pages.cookies, priority: 0.3, frequency: "yearly", jsonLdType: "WebPage" },
  ];

  for (const s of staticSpecs) {
    pushRoute({
      path: s.path,
      kind: s.kind,
      label: s.label,
      isLive: true,
      baseTitle: s.entry.title,
      baseDescription: s.entry.description,
      defaultPriority: s.priority,
      defaultFrequency: s.frequency,
      defaultJsonLdType: s.jsonLdType,
    });
  }

  for (const service of chrome.services) {
    pushRoute({
      path: `/services/${service.slug}`,
      kind: "service",
      label: service.title,
      isLive: true,
      baseTitle: service.seoTitle ?? `${service.title} — ${seo.siteName}`,
      baseDescription: service.seoDescription ?? service.description,
      defaultPriority: 0.85,
      defaultFrequency: "weekly",
      defaultJsonLdType: "Service",
    });
  }

  for (const post of posts) {
    const isLive =
      post.status === "PUBLISHED" &&
      (!post.publishedAt || post.publishedAt.getTime() <= now.getTime());
    pushRoute({
      path: `/blog/${post.slug}`,
      kind: "blogPost",
      label: post.title,
      isLive,
      status: post.status,
      baseTitle: post.seoTitle ?? `${post.title} — ${seo.siteName}`,
      baseDescription: post.seoDescription ?? post.excerpt,
      defaultPriority: 0.75,
      defaultFrequency: "weekly",
      defaultJsonLdType: "Article",
    });
  }

  for (const col of collections) {
    pushRoute({
      path: `/${col.slug}`,
      kind: "collection",
      label: col.title,
      isLive: col.published,
      baseTitle: col.seoTitle ?? `${col.title} — ${seo.siteName}`,
      baseDescription: col.seoDescription ?? col.description,
      defaultPriority: 0.8,
      defaultFrequency: "weekly",
      defaultJsonLdType: "CollectionPage",
    });
    for (const item of col.items) {
      const itemLive =
        col.published &&
        item.status === "PUBLISHED" &&
        (!item.publishedAt || item.publishedAt.getTime() <= now.getTime());
      pushRoute({
        path: `/${col.slug}/${item.slug}`,
        kind: "collectionItem",
        label: item.title,
        isLive: itemLive,
        status: item.status,
        baseTitle: item.seoTitle ?? `${item.title} — ${seo.siteName}`,
        baseDescription: item.seoDescription ?? item.excerpt,
        defaultPriority: 0.75,
        defaultFrequency: "weekly",
        defaultJsonLdType: item.priceLabel ? "Product" : "WebPage",
      });
    }
  }

  for (const page of customPages) {
    const isLive =
      page.status === "PUBLISHED" &&
      (!page.publishedAt || page.publishedAt.getTime() <= now.getTime());
    const parsedBlocks = BlocksListSchema.safeParse(page.sections);
    const blocks = parsedBlocks.success ? parsedBlocks.data : [];
    const headingTags = resolveCustomPageHeadingTags(blocks);
    const headings = blocks
      .map((block, index) => ({
        index,
        blockType: block.type,
        resolvedTag: headingTags[index] ?? "h2",
        explicitTag:
          "headingTag" in block && block.headingTag ? block.headingTag : null,
        hasHeading: blockHasRenderableHeading(block),
      }))
      .filter((entry) => entry.hasHeading)
      .map(({ index, blockType, resolvedTag, explicitTag }) => ({
        index,
        blockType,
        resolvedTag,
        explicitTag,
      }));
    const h1Count = headings.filter((h) => h.resolvedTag === "h1").length;

    pushRoute({
      path: `/${page.slug}`,
      kind: "customPage",
      label: page.title,
      isLive,
      status: page.status,
      baseTitle: page.seoTitle ?? `${page.title} — ${seo.siteName}`,
      baseDescription:
        page.seoDescription ?? page.subtitle ?? seo.defaultDescription,
      defaultPriority: 0.8,
      defaultFrequency: "weekly",
      defaultJsonLdType: "WebPage",
      customPageAudit: {
        blockCount: blocks.length,
        h1Count,
        headings,
      },
    });
  }

  const indexableLive = routes.filter(
    (r) => r.isLive && r.robots.index && !r.activeRedirectDestination
  );

  const titleGroups = new Map<string, string[]>();
  const descGroups = new Map<string, string[]>();
  for (const r of indexableLive) {
    const tKey = r.effectiveTitle.trim().toLowerCase();
    titleGroups.set(tKey, [...(titleGroups.get(tKey) ?? []), r.path]);
    const dKey = r.effectiveDescription.trim().toLowerCase();
    descGroups.set(dKey, [...(descGroups.get(dKey) ?? []), r.path]);
  }

  const duplicateTitles = Array.from(titleGroups.entries())
    .filter(([, paths]) => paths.length > 1)
    .map(([title, paths]) => ({ title, paths }));
  const duplicateDescriptions = Array.from(descGroups.entries())
    .filter(([, paths]) => paths.length > 1)
    .map(([description, paths]) => ({ description, paths }));

  const titleLengthWarnings = indexableLive
    .filter((r) => r.titleLength < 15 || r.titleLength > 65)
    .map((r) => ({
      path: r.path,
      length: r.titleLength,
      title: r.effectiveTitle,
      reason: r.titleLength < 15 ? "Too short (<15 chars)" : "Too long (>65 chars)",
    }));

  const descriptionLengthWarnings = indexableLive
    .filter((r) => r.descriptionLength < 50 || r.descriptionLength > 165)
    .map((r) => ({
      path: r.path,
      length: r.descriptionLength,
      description: r.effectiveDescription,
      reason:
        r.descriptionLength < 50
          ? "Too short (<50 chars)"
          : "Too long (>165 chars)",
    }));

  const orphanRoutes = indexableLive
    .filter(
      (r) =>
        (r.kind === "customPage" || r.kind === "collection") &&
        !r.inHeaderNav &&
        !r.inFooterNav
    )
    .map((r) => ({ path: r.path, kind: r.kind, label: r.label }));

  const nonSelfCanonicalRoutes = routes
    .filter((r) => !r.isSelfCanonical)
    .map((r) => ({ path: r.path, canonical: r.effectiveCanonical }));

  const noIndexRoutes = routes.filter((r) => !r.robots.index).map((r) => r.path);
  const excludedFromSitemapRoutes = routes
    .filter((r) => r.isLive && !r.inSitemap)
    .map((r) => r.path);
  const redirectedRoutes = routes
    .filter((r) => Boolean(r.activeRedirectDestination))
    .map((r) => ({
      path: r.path,
      destination: r.activeRedirectDestination!,
    }));

  const customPageHeadingIssues = routes
    .filter((r) => r.customPageAudit && r.customPageAudit.h1Count !== 1)
    .map((r) => ({
      path: r.path,
      h1Count: r.customPageAudit!.h1Count,
      issue:
        r.customPageAudit!.h1Count === 0
          ? "Page has no H1 heading."
          : `Page has ${r.customPageAudit!.h1Count} H1 headings (expected exactly 1).`,
    }));

  const staleSeoOverrides = overrides
    .filter((o) => !knownPaths.has(o.path))
    .map((o) => ({ id: o.id, path: o.path }));

  const issues = {
    duplicateTitles,
    duplicateDescriptions,
    titleLengthWarnings,
    descriptionLengthWarnings,
    orphanRoutes,
    nonSelfCanonicalRoutes,
    noIndexRoutes,
    excludedFromSitemapRoutes,
    redirectedRoutes,
    customPageHeadingIssues,
    staleSeoOverrides,
  };

  const issuesCount =
    duplicateTitles.length +
    duplicateDescriptions.length +
    titleLengthWarnings.length +
    descriptionLengthWarnings.length +
    orphanRoutes.length +
    customPageHeadingIssues.length +
    staleSeoOverrides.length;

  return {
    siteUrl,
    summary: {
      totalRoutes: routes.length,
      liveIndexableRoutes: indexableLive.length,
      sitemapRoutes: routes.filter((r) => r.inSitemap).length,
      seoOverridesConfigured: overrides.length,
      activeRedirects: redirects.length,
      headerTopLevelLinks: chrome.nav.links.length,
      headerNestedChildren: chrome.nav.links.reduce(
        (acc, l) => acc + (l.children?.length ?? 0),
        0
      ),
      footerLinks: chrome.footer.navLinks.length,
      issuesCount,
    },
    builtInHeadingHierarchy: {
      "/": "H1 (Hero) -> H2 (Services/About/Process/Contact) -> H3 (Cards/Pillars)",
      "/about": "H1 (Hero) -> H2 (Story/Pillars/Clients/Principles) -> H3 (Cards)",
      "/services": "H1 (Hero) -> H2 (Service titles)",
      "/services/[slug]": "H1 (Title) -> sr-only H2 (Overview) -> H3 (Features), H2 (Includes/Results/FAQs)",
      "/portfolio": "H1 (PortfolioHeader) -> H2 (PortfolioGrid project cards)",
      "/contact": "H1 (Contact via headingAs='h1') -> H3",
      "/blog": "H1 (Hero) -> H2 (Post cards)",
    },
    issues,
    navigation: {
      headerLinks: chrome.nav.links,
      footerLinks: chrome.footer.navLinks,
    },
    routes,
  };
}

/** Resolves full effective SEO & breadcrumb details for a single normalized route path. */
export async function resolveSinglePageSeo(rawPath: string) {
  const normalizedPath = normalizeRoutePath(rawPath);
  const report = await buildSiteSeoAuditReport({ includeDrafts: true });
  const matched = report.routes.find((r) => r.path === normalizedPath) ?? null;
  const override = await prisma.seoOverride.findUnique({
    where: { path: normalizedPath },
  });

  const breadcrumbs =
    matched?.breadcrumbs ??
    resolveBreadcrumbsInMemory(
      normalizedPath,
      override?.breadcrumbLabel || segmentToFallbackLabel(normalizedPath),
      new Map(override ? [[override.path, override]] : [])
    );

  return {
    path: normalizedPath,
    matchedRoute: matched,
    seoOverride: override,
    breadcrumbs,
    breadcrumbJsonLd: buildBreadcrumbJsonLd(breadcrumbs),
  };
}

