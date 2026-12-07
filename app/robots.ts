import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://jarwix.com"
  ).replace(/\/$/, "");

  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/api/media/", "/api/og", "/api/email-asset"],
      disallow: ["/api/", "/blog/preview/", "/preview/"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
