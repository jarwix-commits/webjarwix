import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RiArrowLeftLine } from "@remixicon/react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import AuditCTA from "../../components/AuditCTA";
import {
  getPostBySlug,
  getPublishedPosts,
  getServices,
  getSiteSection,
} from "@/lib/cms";
import { MarkdownContent } from "@/lib/markdown";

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
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Article Not Found — Jarwix" };
  return {
    title: post.seoTitle ?? `${post.title} — Jarwix`,
    description: post.seoDescription ?? post.excerpt,
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, footerData, services] = await Promise.all([
    getPostBySlug(slug),
    getSiteSection("site.footer"),
    getServices(),
  ]);

  if (!post) notFound();

  const publishedDate = post.publishedAt
    ? new Intl.DateTimeFormat("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      }).format(post.publishedAt)
    : null;

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#050505] pt-32 pb-20 px-4 sm:px-8 md:px-12">
        <article className="max-w-3xl mx-auto">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-xs mb-10 transition-colors hover:text-[#FFF5F0]"
            style={{ color: "rgba(255,245,240,0.5)" }}
          >
            <RiArrowLeftLine size={14} />
            Back to all articles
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
      <AuditCTA />
      <Footer
        data={footerData}
        serviceLinks={services.map((s) => ({
          label: s.title,
          href: `/services/${s.slug}`,
        }))}
      />
    </>
  );
}
