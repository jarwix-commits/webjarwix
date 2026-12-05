import Link from "next/link";
import { RiArrowLeftLine } from "@remixicon/react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import AuditCTA from "./AuditCTA";
import { PageBreadcrumbs } from "./SeoMarkup";
import type { BreadcrumbItem } from "@/lib/cms";
import { MarkdownContent } from "@/lib/markdown";
import type { Post } from "@/app/generated/prisma/client";
import { DEFAULT_SECTIONS } from "@/lib/cms-defaults";
import type { SiteSectionMap } from "@/lib/cms-schemas";

interface BlogPostViewProps {
  post: Post;
  navData?: SiteSectionMap["site.nav"];
  footerData: SiteSectionMap["site.footer"];
  serviceLinks: Array<{ label: string; href: string }>;
  backLabel?: string;
  auditData?: SiteSectionMap["home.audit"];
  isPreview?: boolean;
  breadcrumbs?: BreadcrumbItem[];
}

/** Shared presenter for public published blog posts and authenticated draft previews. */
export function BlogPostView({
  post,
  navData = DEFAULT_SECTIONS["site.nav"],
  footerData,
  serviceLinks,
  backLabel = DEFAULT_SECTIONS["blog.page"].backToBlogLabel,
  auditData = DEFAULT_SECTIONS["home.audit"],
  isPreview = false,
  breadcrumbs,
}: BlogPostViewProps) {
  const publishedDate = post.publishedAt
    ? new Intl.DateTimeFormat("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      }).format(post.publishedAt)
    : null;

  return (
    <>
      <Navbar data={navData} />
      <main className="min-h-screen bg-[#050505] pt-32 pb-20 px-4 sm:px-6 md:px-8 lg:px-12">
        <article className="max-w-3xl mx-auto">
          {breadcrumbs && breadcrumbs.length > 1 && (
            <PageBreadcrumbs trail={breadcrumbs} className="mb-6" />
          )}
          {isPreview && post.status !== "PUBLISHED" && (
            <div
              className="mb-8 rounded-2xl px-4 py-3 text-xs flex items-center justify-between gap-3"
              style={{
                background: "rgba(255,90,31,0.12)",
                border: "1px solid rgba(255,90,31,0.3)",
                color: "#FFF5F0",
              }}
            >
              <span>
                <strong style={{ color: "#FF5A1F" }}>{post.status} PREVIEW</strong> — Not visible on the public blog.
              </span>
            </div>
          )}

          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-xs mb-10 transition-colors hover:text-[#FFF5F0]"
            style={{ color: "rgba(255,245,240,0.5)" }}
          >
            <RiArrowLeftLine size={14} />
            {backLabel}
          </Link>

          <div className="flex flex-wrap items-center gap-3 mb-5">
            <span
              className="text-[10px] tracking-[0.2em] uppercase font-semibold px-3 py-1 rounded-full"
              style={{
                background: "rgba(255,90,31,0.12)",
                color: "#FF5A1F",
                border: "1px solid rgba(255,90,31,0.25)",
              }}
            >
              {post.category}
            </span>
            {publishedDate && (
              <span
                className="text-xs"
                style={{ color: "rgba(255,245,240,0.45)" }}
              >
                {publishedDate}
              </span>
            )}
          </div>

          <h1
            className="text-3xl sm:text-5xl md:text-6xl leading-[0.95] mb-6"
            style={{ fontFamily: '"Hanson Bold", serif', color: "#FFF5F0" }}
          >
            {post.title}
          </h1>

          <p
            className="text-base sm:text-lg leading-relaxed mb-10"
            style={{ color: "rgba(255,245,240,0.65)" }}
          >
            {post.excerpt}
          </p>

          {post.coverImage && (
            <div className="relative aspect-[16/9] rounded-3xl overflow-hidden mb-12">
              <img
                src={post.coverImage}
                alt={post.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div
            className="pt-8"
            style={{ borderTop: "1px solid rgba(255,245,240,0.08)" }}
          >
            <MarkdownContent content={post.content} />
          </div>

          {post.tags.length > 0 && (
            <div
              className="mt-12 pt-8 flex flex-wrap gap-2"
              style={{ borderTop: "1px solid rgba(255,245,240,0.08)" }}
            >
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-[11px] px-3 py-1 rounded-full"
                  style={{
                    background: "rgba(255,90,31,0.07)",
                    color: "rgba(255,90,31,0.8)",
                    border: "1px solid rgba(255,90,31,0.15)",
                  }}
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </article>
      </main>
      <AuditCTA data={auditData} />
      <Footer
        data={footerData}
        serviceLinks={serviceLinks}
      />
    </>
  );
}
