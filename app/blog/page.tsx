import type { Metadata } from "next";
import Link from "next/link";
import { RiArrowRightLine } from "@remixicon/react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import AuditCTA from "../components/AuditCTA";
import { getPublishedPosts, getServices, getSiteSection } from "@/lib/cms";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Blog & Insights — Jarwix",
  description:
    "AI-powered marketing playbooks, web & SEO engineering guides, and automation case studies from Jarwix.",
};

function formatDate(date: Date | null): string {
  if (!date) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export default async function BlogPage() {
  const [posts, footerData, services] = await Promise.all([
    getPublishedPosts(),
    getSiteSection("site.footer"),
    getServices(),
  ]);

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#050505] pt-32 pb-24 px-4 sm:px-8 md:px-12">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-16 md:mb-20 text-center max-w-3xl mx-auto">
            <p
              className="text-[10px] tracking-[0.22em] uppercase font-semibold mb-5"
              style={{ color: "#FF5A1F" }}
            >
              Insights & Playbooks
            </p>
            <h1
              className="text-5xl sm:text-6xl md:text-7xl leading-[0.9] mb-6"
              style={{ fontFamily: '"Hanson Bold", serif', color: "#FFF5F0" }}
            >
              Growth by design.
            </h1>
            <p
              className="text-sm sm:text-base leading-relaxed"
              style={{ color: "rgba(255,245,240,0.6)" }}
            >
              Field notes on AI marketing, technical SEO, brand systems, and workflow automation from the Jarwix team.
            </p>
          </div>

          {posts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((post) => (
                <Link
                  key={post.id}
                  href={`/blog/${post.slug}`}
                  className="group rounded-3xl overflow-hidden flex flex-col justify-between transition-colors duration-300"
                  style={{
                    background: "#0A0A0A",
                    border: "1px solid rgba(255,90,31,0.12)",
                  }}
                >
                  <div>
                    {post.coverImage && (
                      <div className="relative aspect-[16/10] w-full overflow-hidden">
                        <img
                          src={post.coverImage}
                          alt={post.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-transparent opacity-70" />
                      </div>
                    )}
                    <div className="p-7">
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <span
                          className="text-[10px] tracking-[0.18em] uppercase font-semibold"
                          style={{ color: "#FF5A1F" }}
                        >
                          {post.category}
                        </span>
                        {post.publishedAt && (
                          <span
                            className="text-[11px]"
                            style={{ color: "rgba(255,245,240,0.35)" }}
                          >
                            {formatDate(post.publishedAt)}
                          </span>
                        )}
                      </div>
                      <h2
                        className="text-xl sm:text-2xl mb-3 leading-tight transition-colors duration-200 group-hover:text-[#FF5A1F]"
                        style={{
                          fontFamily: '"Hanson Bold", serif',
                          color: "#FFF5F0",
                        }}
                      >
                        {post.title}
                      </h2>
                      <p
                        className="text-sm leading-relaxed"
                        style={{ color: "rgba(255,245,240,0.58)" }}
                      >
                        {post.excerpt}
                      </p>
                    </div>
                  </div>
                  <div className="px-7 pb-7 pt-2 flex items-center justify-between">
                    <span
                      className="inline-flex items-center gap-1.5 text-xs font-semibold group-hover:gap-2.5 transition-all"
                      style={{ color: "#FF5A1F" }}
                    >
                      Read article
                      <RiArrowRightLine size={13} />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div
              className="rounded-3xl p-12 text-center max-w-2xl mx-auto"
              style={{
                background: "#0E0E0E",
                border: "1px solid rgba(255,90,31,0.12)",
              }}
            >
              <p
                className="text-lg uppercase mb-3"
                style={{ fontFamily: '"Hanson Bold", serif', color: "#FFF5F0" }}
              >
                No published articles yet
              </p>
              <p
                className="text-sm leading-relaxed"
                style={{ color: "rgba(255,245,240,0.5)" }}
              >
                Draft and publish articles directly through the Jarwix CMS MCP server using the <code className="text-[#FF5A1F]">upsert_post</code> and <code className="text-[#FF5A1F]">publish_post</code> tools.
              </p>
            </div>
          )}
        </div>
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
