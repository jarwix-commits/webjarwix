import type { Metadata } from "next";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import { BlogPostView } from "../../components/BlogPostView";
import { JsonLdScript } from "../../components/SeoMarkup";
import {
  buildBreadcrumbJsonLd,
  buildRouteMetadata,
  getActiveRedirect,
  getPostBySlug,
  getPublishedPosts,
  getSeoOverride,
  getSiteChrome,
  getSiteSection,
  getSiteUrl,
  resolveBreadcrumbTrail,
} from "@/lib/cms";

export const revalidate = 60;

export async function generateStaticParams() {
  const posts = await getPublishedPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const routePath = `/blog/${slug}`;
  const [post, seo, seoOverride] = await Promise.all([
    getPostBySlug(slug),
    getSiteSection("site.seo"),
    getSeoOverride(routePath),
  ]);
  if (!post) return { title: `Article Not Found — ${seo.siteName}` };
  const title = post.seoTitle ?? `${post.title} — ${seo.siteName}`;
  const description = post.seoDescription ?? post.excerpt;
  return buildRouteMetadata({
    path: routePath,
    fallbackTitle: title,
    fallbackDescription: description,
    ogImage: post.ogImage,
    fallbackImage: post.coverImage,
    badge: post.category,
    openGraphType: "article",
    publishedTime: post.publishedAt?.toISOString() ?? null,
    modifiedTime: post.updatedAt.toISOString(),
    authors: [seo.siteName],
    override: seoOverride,
  });
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const routePath = `/blog/${slug}`;
  const activeRedirect = await getActiveRedirect(routePath);
  if (activeRedirect) {
    if (activeRedirect.permanent) permanentRedirect(activeRedirect.destination);
    redirect(activeRedirect.destination);
  }

  const [post, chrome, blogPage, auditData, seo, seoOverride] =
    await Promise.all([
      getPostBySlug(slug),
      getSiteChrome(),
      getSiteSection("blog.page"),
      getSiteSection("home.audit"),
      getSiteSection("site.seo"),
      getSeoOverride(routePath),
    ]);

  if (!post) notFound();

  const siteUrl = getSiteUrl();
  const postUrl = `${siteUrl}${routePath}`;
  const trail = await resolveBreadcrumbTrail({
    path: routePath,
    currentLabel: post.title,
    seoOverride,
  });

  const articleJsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": seoOverride?.jsonLdType || "Article",
    headline: seoOverride?.seoTitle?.trim() || post.title,
    description: seoOverride?.seoDescription?.trim() || post.excerpt,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": postUrl,
    },
    datePublished: (post.publishedAt ?? post.createdAt).toISOString(),
    dateModified: post.updatedAt.toISOString(),
    author: {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: seo.siteName,
    },
    publisher: { "@id": `${siteUrl}/#organization` },
  };
  const imgUrl = seoOverride?.ogImage || post.ogImage || post.coverImage;
  if (imgUrl) {
    articleJsonLd.image = /^https?:\/\//i.test(imgUrl)
      ? imgUrl
      : `${siteUrl}${imgUrl.startsWith("/") ? imgUrl : `/${imgUrl}`}`;
  }

  return (
    <>
      <JsonLdScript data={[articleJsonLd, buildBreadcrumbJsonLd(trail)]} />
      <BlogPostView
        post={post}
        navData={chrome.nav}
        footerData={chrome.footer}
        serviceLinks={chrome.serviceLinks}
        backLabel={blogPage.backToBlogLabel}
        auditData={auditData}
        breadcrumbs={seoOverride?.showBreadcrumbs ? trail : undefined}
      />
    </>
  );
}
