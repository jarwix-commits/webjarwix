import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogPostView } from "../../../components/BlogPostView";
import {
  getPostForPreviewBySlug,
  getSiteChrome,
  getSiteSection,
} from "@/lib/cms";
import { verifyDraftPreviewToken } from "@/lib/mcp/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Draft Preview — Jarwix",
  robots: { index: false, follow: false },
};

export default async function BlogDraftPreviewPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { slug } = await params;
  const { token = "" } = await searchParams;

  if (!verifyDraftPreviewToken(slug, token)) {
    notFound();
  }

  const [post, chrome, blogPage, auditData] = await Promise.all([
    getPostForPreviewBySlug(slug),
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
      isPreview
    />
  );
}
