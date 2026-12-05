import type { Metadata } from "next";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import { BlogPostView } from "../../components/BlogPostView";
import {
  buildPageOgImages,
  getActiveRedirect,
  getPostBySlug,
  getPublishedPosts,
  getSiteChrome,
  getSiteSection,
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
  const [post, seo] = await Promise.all([
    getPostBySlug(slug),
    getSiteSection("site.seo"),
  ]);
  if (!post) return { title: `Article Not Found — ${seo.siteName}` };
  const title = post.seoTitle ?? `${post.title} — ${seo.siteName}`;
  const description = post.seoDescription ?? post.excerpt;
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: buildPageOgImages({
        ogImage: post.ogImage,
        fallbackImage: post.coverImage,
        title: post.title,
        subtitle: post.excerpt,
        badge: post.category,
      }),
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const activeRedirect = await getActiveRedirect(`/blog/${slug}`);
  if (activeRedirect) {
    if (activeRedirect.permanent) permanentRedirect(activeRedirect.destination);
    redirect(activeRedirect.destination);
  }

  const [post, chrome, blogPage, auditData] = await Promise.all([
    getPostBySlug(slug),
    getSiteChrome(),
    getSiteSection("blog.page"),
    getSiteSection("home.audit"),
  ]);

  if (!post) notFound();

  return (
    <BlogPostView
      post={post}
      navData={chrome.nav}
      footerData={chrome.footer}
      serviceLinks={chrome.serviceLinks}
      backLabel={blogPage.backToBlogLabel}
      auditData={auditData}
    />
  );
}
