import type { MetadataRoute } from "next";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { getServices } from "@/lib/cms";

export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://jarwix.com"
  ).replace(/\/$/, "");
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${baseUrl}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/services`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/portfolio`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/blog`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${baseUrl}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${baseUrl}/cookies`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  const services = await getServices();
  const serviceEntries: MetadataRoute.Sitemap = services.map((service) => ({
    url: `${baseUrl}/services/${service.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  if (!isDatabaseConfigured()) {
    return [...staticRoutes, ...serviceEntries];
  }

  try {
    const [posts, collections, customPages] = await Promise.all([
      prisma.post.findMany({
        where: { status: "PUBLISHED" },
        select: { slug: true, updatedAt: true },
      }),
      prisma.collection.findMany({
        where: { published: true },
        select: {
          slug: true,
          updatedAt: true,
          items: {
            where: { status: "PUBLISHED" },
            select: { slug: true, updatedAt: true },
          },
        },
      }),
      prisma.customPage.findMany({
        where: { status: "PUBLISHED" },
        select: { slug: true, updatedAt: true },
      }),
    ]);

    const postEntries: MetadataRoute.Sitemap = posts.map((post) => ({
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: post.updatedAt,
      changeFrequency: "weekly",
      priority: 0.75,
    }));

    const collectionEntries: MetadataRoute.Sitemap = [];
    for (const col of collections) {
      collectionEntries.push({
        url: `${baseUrl}/${col.slug}`,
        lastModified: col.updatedAt,
        changeFrequency: "weekly",
        priority: 0.8,
      });
      for (const item of col.items) {
        collectionEntries.push({
          url: `${baseUrl}/${col.slug}/${item.slug}`,
          lastModified: item.updatedAt,
          changeFrequency: "weekly",
          priority: 0.75,
        });
      }
    }

    const customPageEntries: MetadataRoute.Sitemap = customPages.map((page) => ({
      url: `${baseUrl}/${page.slug}`,
      lastModified: page.updatedAt,
      changeFrequency: "weekly",
      priority: 0.8,
    }));

    return [
      ...staticRoutes,
      ...serviceEntries,
      ...postEntries,
      ...collectionEntries,
      ...customPageEntries,
    ];
  } catch (err) {
    console.error("[app/sitemap]", err);
    return [...staticRoutes, ...serviceEntries];
  }
}
