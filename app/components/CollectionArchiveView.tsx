import Link from "next/link";
import { RiArrowRightLine, RiCheckLine } from "@remixicon/react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import AuditCTA from "./AuditCTA";
import { PageBreadcrumbs } from "./SeoMarkup";
import type { BreadcrumbItem } from "@/lib/cms";
import type { SiteSectionMap } from "@/lib/cms-schemas";
import type { Collection, CollectionItem } from "@/app/generated/prisma/client";

interface CollectionArchiveViewProps {
  collection: Collection;
  items: CollectionItem[];
  navData: SiteSectionMap["site.nav"];
  footerData: SiteSectionMap["site.footer"];
  serviceLinks: Array<{ label: string; href: string }>;
  auditData: SiteSectionMap["home.audit"];
  breadcrumbs?: BreadcrumbItem[];
}

/** Shared presenter for dynamic collection archive pages (e.g. /products, /courses). */
export function CollectionArchiveView({
  collection: col,
  items,
  navData,
  footerData,
  serviceLinks,
  auditData,
  breadcrumbs,
}: CollectionArchiveViewProps) {
  const isGrid = col.layout === "grid";
  const isEditorial = col.layout === "editorial";

  return (
    <>
      <Navbar data={navData} />
      <main className="min-h-screen bg-[#050505] pt-32 pb-24 px-4 sm:px-6 md:px-8 lg:px-12">
        <div className="max-w-site mx-auto w-full">
          {breadcrumbs && breadcrumbs.length > 1 && (
            <PageBreadcrumbs trail={breadcrumbs} className="mb-8" />
          )}
          {/* Header */}
          <div className="mb-16 md:mb-20 text-center max-w-3xl mx-auto">
            {col.tagline && (
              <p
                className="text-[10px] tracking-[0.22em] uppercase font-semibold mb-5"
                style={{ color: "#FF5A1F" }}
              >
                {col.tagline}
              </p>
            )}
            <h1
              className="text-5xl sm:text-6xl md:text-7xl leading-[0.9] mb-6"
              style={{ fontFamily: '"Hanson Bold", serif', color: "#FFF5F0" }}
            >
              {col.title}
            </h1>
            <p
              className="text-sm sm:text-base leading-relaxed"
              style={{ color: "rgba(255,245,240,0.62)" }}
            >
              {col.description}
            </p>
          </div>

          {col.heroImage && (
            <div className="relative aspect-[21/9] rounded-3xl overflow-hidden mb-16">
              <img
                src={col.heroImage}
                alt={col.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent opacity-60" />
            </div>
          )}

          {items.length > 0 ? (
            <div
              className={
                isEditorial
                  ? "space-y-6 max-w-4xl mx-auto"
                  : isGrid
                    ? "grid grid-cols-1 md:grid-cols-2 gap-8"
                    : "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              }
            >
              {items.map((item) => (
                <Link
                  key={item.id}
                  href={`/${col.slug}/${item.slug}`}
                  className={`group rounded-3xl overflow-hidden transition-colors duration-300 ${
                    isEditorial
                      ? "grid grid-cols-1 md:grid-cols-5 items-stretch"
                      : "flex flex-col justify-between"
                  }`}
                  style={{
                    background: "#0A0A0A",
                    border: "1px solid rgba(255,90,31,0.12)",
                  }}
                >
                  {item.coverImage && (
                    <div
                      className={`relative overflow-hidden ${
                        isEditorial
                          ? "md:col-span-2 min-h-[220px]"
                          : isGrid
                            ? "aspect-[4/3] w-full"
                            : "aspect-[16/10] w-full"
                      }`}
                    >
                      <img
                        src={item.coverImage}
                        alt={item.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-transparent opacity-70" />
                    </div>
                  )}

                  <div
                    className={`p-7 flex flex-col justify-between ${
                      isEditorial && item.coverImage
                        ? "md:col-span-3"
                        : isEditorial
                          ? "md:col-span-5"
                          : "flex-1"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-4">
                        {item.badge ? (
                          <span
                            className="text-[10px] tracking-[0.18em] uppercase font-semibold"
                            style={{ color: "#FF5A1F" }}
                          >
                            {item.badge}
                          </span>
                        ) : (
                          <span />
                        )}
                        {item.priceLabel && (
                          <span
                            className="text-xs font-semibold px-2.5 py-0.5 rounded-full"
                            style={{
                              background: "rgba(255,90,31,0.12)",
                              color: "#FFF5F0",
                              border: "1px solid rgba(255,90,31,0.22)",
                            }}
                          >
                            {item.priceLabel}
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
                        {item.title}
                      </h2>

                      <p
                        className="text-sm leading-relaxed mb-5"
                        style={{ color: "rgba(255,245,240,0.58)" }}
                      >
                        {item.excerpt}
                      </p>

                      {item.features.length > 0 && (
                        <ul className="space-y-1.5 mb-6">
                          {item.features.slice(0, 3).map((feat, idx) => (
                            <li
                              key={`${feat}-${idx}`}
                              className="flex items-start gap-2 text-xs"
                              style={{ color: "rgba(255,245,240,0.55)" }}
                            >
                              <RiCheckLine
                                size={13}
                                className="shrink-0 mt-0.5"
                                style={{ color: "#FF5A1F" }}
                              />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="pt-2 flex items-center justify-between">
                      <span
                        className="inline-flex items-center gap-1.5 text-xs font-semibold group-hover:gap-2.5 transition-all"
                        style={{ color: "#FF5A1F" }}
                      >
                        {col.ctaLabel}
                        <RiArrowRightLine size={13} />
                      </span>
                    </div>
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
                {col.emptyTitle ?? `${col.title} coming soon`}
              </p>
              <p
                className="text-sm leading-relaxed"
                style={{ color: "rgba(255,245,240,0.5)" }}
              >
                {col.emptyBody ??
                  "New entries are being prepared. Check back shortly."}
              </p>
            </div>
          )}
        </div>
      </main>
      <AuditCTA data={auditData} />
      <Footer data={footerData} serviceLinks={serviceLinks} />
    </>
  );
}
