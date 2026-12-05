import Link from "next/link";
import {
  RiArrowLeftLine,
  RiArrowRightLine,
  RiCheckLine,
} from "@remixicon/react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import AuditCTA from "./AuditCTA";
import AuditModalTrigger from "./AuditModalTrigger";
import { PageBreadcrumbs } from "./SeoMarkup";
import type { BreadcrumbItem } from "@/lib/cms";
import { MarkdownContent } from "@/lib/markdown";
import { CollectionSpecSchema, type SiteSectionMap } from "@/lib/cms-schemas";
import type { Collection, CollectionItem } from "@/app/generated/prisma/client";
import { z } from "zod";

interface CollectionItemViewProps {
  collection: Collection;
  item: CollectionItem;
  navData: SiteSectionMap["site.nav"];
  footerData: SiteSectionMap["site.footer"];
  serviceLinks: Array<{ label: string; href: string }>;
  auditData: SiteSectionMap["home.audit"];
  isPreview?: boolean;
  breadcrumbs?: BreadcrumbItem[];
}

const SpecsArraySchema = z.array(CollectionSpecSchema);

/** Shared presenter for public collection items and HMAC-verified draft previews. */
export function CollectionItemView({
  collection,
  item,
  navData,
  footerData,
  serviceLinks,
  auditData,
  isPreview = false,
  breadcrumbs,
}: CollectionItemViewProps) {
  const parsedSpecs = SpecsArraySchema.safeParse(item.specs);
  const specs = parsedSpecs.success ? parsedSpecs.data : [];

  const ctaUrl = item.ctaUrl?.trim() || "#audit";
  const isExternalCta =
    ctaUrl.startsWith("https://") || ctaUrl.startsWith("http://");
  const isModalCta = ctaUrl === "#audit" || ctaUrl === "#";

  const publishedDate = item.publishedAt
    ? new Intl.DateTimeFormat("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      }).format(item.publishedAt)
    : null;

  return (
    <>
      <Navbar data={navData} />
      <main className="min-h-screen bg-[#050505] pt-32 pb-20 px-4 sm:px-6 md:px-8 lg:px-12">
        <div className="max-w-site mx-auto w-full">
          {breadcrumbs && breadcrumbs.length > 1 && (
            <PageBreadcrumbs trail={breadcrumbs} className="mb-6" />
          )}
          {isPreview && item.status !== "PUBLISHED" && (
            <div
              className="mb-8 rounded-2xl px-4 py-3 text-xs flex items-center justify-between gap-3 max-w-4xl mx-auto"
              style={{
                background: "rgba(255,90,31,0.12)",
                border: "1px solid rgba(255,90,31,0.3)",
                color: "#FFF5F0",
              }}
            >
              <span>
                <strong style={{ color: "#FF5A1F" }}>{item.status} PREVIEW</strong> — Not visible on the public {collection.title} page.
              </span>
            </div>
          )}

          <div className="max-w-4xl mx-auto">
            <Link
              href={`/${collection.slug}`}
              className="inline-flex items-center gap-2 text-xs mb-10 transition-colors hover:text-[#FFF5F0]"
              style={{ color: "rgba(255,245,240,0.5)" }}
            >
              <RiArrowLeftLine size={14} />
              Back to {collection.title}
            </Link>

            <div className="flex flex-wrap items-center gap-3 mb-5">
              {item.badge && (
                <span
                  className="text-[10px] tracking-[0.2em] uppercase font-semibold px-3 py-1 rounded-full"
                  style={{
                    background: "rgba(255,90,31,0.12)",
                    color: "#FF5A1F",
                    border: "1px solid rgba(255,90,31,0.25)",
                  }}
                >
                  {item.badge}
                </span>
              )}
              {item.priceLabel && (
                <span
                  className="text-xs font-semibold px-3 py-1 rounded-full"
                  style={{
                    background: "#1A1A1A",
                    color: "#FFF5F0",
                    border: "1px solid rgba(255,245,240,0.12)",
                  }}
                >
                  {item.priceLabel}
                </span>
              )}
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
              {item.title}
            </h1>

            <p
              className="text-base sm:text-lg leading-relaxed mb-8"
              style={{ color: "rgba(255,245,240,0.68)" }}
            >
              {item.excerpt}
            </p>

            {/* Primary CTA */}
            <div className="mb-12 flex flex-wrap items-center gap-4">
              {isModalCta ? (
                <AuditModalTrigger
                  label={item.ctaLabel}
                  className="group inline-flex items-center gap-3 rounded-full pl-6 pr-1.5 py-1.5 font-semibold text-sm transition-all duration-300 hover:gap-4"
                  style={{
                    background: "linear-gradient(120deg, #0E0E0E, #FF5A1F)",
                    color: "#FFF5F0",
                  }}
                />
              ) : isExternalCta ? (
                <a
                  href={ctaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-3 rounded-full pl-6 pr-1.5 py-1.5 font-semibold text-sm transition-all duration-300 hover:gap-4"
                  style={{
                    background: "linear-gradient(120deg, #0E0E0E, #FF5A1F)",
                    color: "#FFF5F0",
                  }}
                >
                  {item.ctaLabel}
                  <span
                    className="flex items-center justify-center w-9 h-9 rounded-full transition-transform duration-300 group-hover:scale-110"
                    style={{ background: "rgba(0,0,0,0.15)" }}
                  >
                    <RiArrowRightLine size={16} />
                  </span>
                </a>
              ) : (
                <Link
                  href={ctaUrl}
                  className="group inline-flex items-center gap-3 rounded-full pl-6 pr-1.5 py-1.5 font-semibold text-sm transition-all duration-300 hover:gap-4"
                  style={{
                    background: "linear-gradient(120deg, #0E0E0E, #FF5A1F)",
                    color: "#FFF5F0",
                  }}
                >
                  {item.ctaLabel}
                  <span
                    className="flex items-center justify-center w-9 h-9 rounded-full transition-transform duration-300 group-hover:scale-110"
                    style={{ background: "rgba(0,0,0,0.15)" }}
                  >
                    <RiArrowRightLine size={16} />
                  </span>
                </Link>
              )}
            </div>

            {item.coverImage && (
              <div className="relative aspect-[16/9] rounded-3xl overflow-hidden mb-12">
                <img
                  src={item.coverImage}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            {/* Key Specs / Highlights */}
            {specs.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-12">
                {specs.map((spec, idx) => (
                  <div
                    key={`${spec.label}-${idx}`}
                    className="rounded-2xl p-6"
                    style={{
                      background: "#101010",
                      border: "1px solid rgba(255,90,31,0.15)",
                    }}
                  >
                    <p
                      className="text-2xl sm:text-3xl mb-1 leading-tight"
                      style={{
                        fontFamily: '"Hanson Bold", serif',
                        color: "#FF5A1F",
                      }}
                    >
                      {spec.value}
                    </p>
                    <p
                      className="text-xs leading-relaxed"
                      style={{ color: "rgba(255,245,240,0.55)" }}
                    >
                      {spec.label}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Features Checklist */}
            {item.features.length > 0 && (
              <div
                className="rounded-2xl p-6 sm:p-8 mb-12"
                style={{
                  background: "#0E0E0E",
                  border: "1px solid rgba(255,245,240,0.08)",
                }}
              >
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {item.features.map((feat, idx) => (
                    <li key={`${feat}-${idx}`} className="flex items-start gap-3">
                      <RiCheckLine
                        size={16}
                        className="shrink-0 mt-0.5"
                        style={{ color: "#FF5A1F" }}
                      />
                      <span
                        className="text-sm leading-relaxed"
                        style={{ color: "rgba(255,245,240,0.78)" }}
                      >
                        {feat}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div
              className="pt-8"
              style={{ borderTop: "1px solid rgba(255,245,240,0.08)" }}
            >
              <MarkdownContent content={item.content} />
            </div>
          </div>
        </div>
      </main>
      <AuditCTA data={auditData} />
      <Footer data={footerData} serviceLinks={serviceLinks} />
    </>
  );
}
