import type { MetadataRoute } from "next";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import {
  getAllSeoOverrides,
  getServices,
  getSiteUrl,
  livePublishedWhere,
  normalizeRoutePath,
} from "@/lib/cms";

export const revalidate = 60;

type SitemapFrequency = NonNullable<
  MetadataRoute.Sitemap[number]["changeFrequency"]
>;

const VALID_FREQS = new Set<string>([
  "always",
  "hourly",
  "daily",
  "weekly",
  "monthly",
  "yearly",
  "never",
]);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const now = new Date();
  const overrides = await getAllSeoOverrides();
  const overrideMap = new Map(overrides.map((o) => [o.path, o]));

  const applyOverride = (
    pathKey: string,
    baseEntry: MetadataRoute.Sitemap[number]
  ): MetadataRoute.Sitemap[number] | null => {
    const normalized = normalizeRoutePath(pathKey);
    const ov = overrideMap.get(normalized);
    if (ov?.excludeFromSitemap || ov?.noIndex) return null;

    const changeFrequency =
      ov?.changeFrequency && VALID_FREQS.has(ov.changeFrequency)
        ? (ov.changeFrequency as SitemapFrequency)
        : baseEntry.changeFrequency;

    const priority =
      typeof ov?.sitemapPriority === "number"
        ? ov.sitemapPriority
        : baseEntry.priority;

    const baseTime =
      baseEntry.lastModified instanceof Date
        ? baseEntry.lastModified.getTime()
        : baseEntry.lastModified
          ? new Date(baseEntry.lastModified).getTime()
          : 0;
    const ovTime = ov?.updatedAt ? new Date(ov.updatedAt).getTime() : 0;
    const lastModified =
      ovTime > baseTime ? ov!.updatedAt : (baseEntry.lastModified ?? now);

    return {
      ...baseEntry,
      lastModified,
      changeFrequency,
      priority,
    };
  };

  const staticSpecs: Array<{
    path: string;
    changeFrequency: SitemapFrequency;
    priority: number;
  }> = [
    { path: "/", changeFrequency: "weekly", priority: 1 },
    { path: "/about", changeFrequency: "monthly", priority: 0.8 },
    { path: "/services", changeFrequency: "weekly", priority: 0.9 },
    { path: "/portfolio", changeFrequency: "weekly", priority: 0.8 },
    { path: "/blog", changeFrequency: "weekly", priority: 0.8 },
    { path: "/contact", changeFrequency: "monthly", priority: 0.7 },
    { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
    { path: "/terms", changeFrequency: "yearly", priority: 0.3 },
    { path: "/cookies", changeFrequency: "yearly", priority: 0.3 },
  ];

  const staticRoutes: MetadataRoute.Sitemap = [];
  for (const spec of staticSpecs) {
    const entry = applyOverride(spec.path, {
      url: spec.path === "/" ? `${baseUrl}/` : `${baseUrl}${spec.path}`,
      lastModified: now,
      changeFrequency: spec.changeFrequency,
      priority: spec.priority,
    });
    if (entry) staticRoutes.push(entry);
  }

  const services = await getServices();
  const serviceEntries: MetadataRoute.Sitemap = [];
  for (const service of services) {
    const pathKey = `/services/${service.slug}`;
    const entry = applyOverride(pathKey, {
      url: `${baseUrl}${pathKey}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    });
    if (entry) serviceEntries.push(entry);
  }

  if (!isDatabaseConfigured()) {
    return [...staticRoutes, ...serviceEntries];
  }

  try {
    const publishedFilter = livePublishedWhere();
    const [posts, collections, customPages] = await Promise.all([
      prisma.post.findMany({
        where: publishedFilter,
        select: { slug: true, updatedAt: true },
      }),
      prisma.collection.findMany({
        where: { published: true },
        select: {
          slug: true,
          updatedAt: true,
          items: {
            where: publishedFilter,
            select: { slug: true, updatedAt: true },
          },
        },
      }),
      prisma.customPage.findMany({
        where: publishedFilter,
        select: { slug: true, updatedAt: true },
      }),
    ]);

    const dynamicEntries: MetadataRoute.Sitemap = [];

    for (const post of posts) {
      const pathKey = `/blog/${post.slug}`;
      const entry = applyOverride(pathKey, {
        url: `${baseUrl}${pathKey}`,
        lastModified: post.updatedAt,
        changeFrequency: "weekly",
        priority: 0.75,
      });
      if (entry) dynamicEntries.push(entry);
    }

    for (const col of collections) {
      const colPath = `/${col.slug}`;
      const colEntry = applyOverride(colPath, {
        url: `${baseUrl}${colPath}`,
        lastModified: col.updatedAt,
        changeFrequency: "weekly",
        priority: 0.8,
      });
      if (colEntry) dynamicEntries.push(colEntry);

      for (const item of col.items) {
        const itemPath = `/${col.slug}/${item.slug}`;
        const itemEntry = applyOverride(itemPath, {
          url: `${baseUrl}${itemPath}`,
          lastModified: item.updatedAt,
          changeFrequency: "weekly",
          priority: 0.75,
        });
        if (itemEntry) dynamicEntries.push(itemEntry);
      }
    }

    for (const page of customPages) {
      const pagePath = `/${page.slug}`;
      const entry = applyOverride(pagePath, {
        url: `${baseUrl}${pagePath}`,
        lastModified: page.updatedAt,
        changeFrequency: "weekly",
        priority: 0.8,
      });
      if (entry) dynamicEntries.push(entry);
    }

    return [...staticRoutes, ...serviceEntries, ...dynamicEntries];
  } catch (err) {
    console.error("[app/sitemap]", err);
    return [...staticRoutes, ...serviceEntries];
  }
}
