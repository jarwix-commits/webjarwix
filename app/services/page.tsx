import type { Metadata } from "next";
import Link from "next/link";
import {
  RiMegaphoneLine,
  RiGlobalLine,
  RiPenNibLine,
  RiRobotLine,
  RiArrowRightLine,
  RiCheckLine,
  type RemixiconComponentType,
} from "@remixicon/react";
import ServicesHero from "./ServicesHero";
import AnimatedServiceHeading from "./AnimatedServiceHeading";
import AnimatedServiceImage from "./AnimatedServiceImage";
import AuditModalTrigger from "../components/AuditModalTrigger";
import { JsonLdScript } from "../components/SeoMarkup";
import {
  buildBreadcrumbJsonLd,
  buildRouteMetadata,
  buildWebPageJsonLd,
  getSeoOverride,
  getServices,
  getSiteSection,
  resolveBreadcrumbTrail,
} from "@/lib/cms";
import type { ServiceIconName } from "@/lib/cms-schemas";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSiteSection("site.seo");
  return buildRouteMetadata({
    path: "/services",
    fallbackTitle: seo.pages.services.title,
    fallbackDescription: seo.pages.services.description,
    badge: "Services",
  });
}

const ICON_MAP: Record<ServiceIconName, RemixiconComponentType> = {
  megaphone: RiMegaphoneLine,
  global: RiGlobalLine,
  "pen-nib": RiPenNibLine,
  robot: RiRobotLine,
};

export default async function ServicesPage() {
  const [heroData, pageCopy, services, seo, seoOverride] = await Promise.all([
    getSiteSection("services.hero"),
    getSiteSection("services.page"),
    getServices(),
    getSiteSection("site.seo"),
    getSeoOverride("/services"),
  ]);
  const totalCount = String(services.length).padStart(2, "0");
  const trail = await resolveBreadcrumbTrail({
    path: "/services",
    currentLabel: "Services",
    seoOverride,
  });

  return (
    <div className="bg-black min-h-screen">
      <JsonLdScript
        data={[
          buildWebPageJsonLd({
            path: "/services",
            name: seo.pages.services.title,
            description: seo.pages.services.description,
            defaultType: "CollectionPage",
            override: seoOverride,
          }),
          buildBreadcrumbJsonLd(trail),
        ]}
      />
      {/* ── Hero ───────────────────────────────────────────────────── */}
      <section className="relative min-h-[60vh] flex flex-col justify-end px-4 sm:px-6 md:px-8 lg:px-12 pb-16 sm:pb-24 pt-32 sm:pt-40 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <img
            src={heroData.heroImage}
            alt="Growth Services"
            className="w-full h-full object-cover object-center"
            style={{ filter: "brightness(0.7) saturate(0.8)" }}
            loading="eager"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to right, rgba(14,14,14,0.98) 0%, rgba(14,14,14,0.92) 30%, rgba(14,14,14,0.65) 60%, rgba(14,14,14,0.2) 100%)",
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black" />
        </div>

        <div className="bg-noise absolute inset-0 opacity-[0.08] pointer-events-none mix-blend-overlay" />

        <ServicesHero data={heroData} />
      </section>

      {/* ── Service Sections ───────────────────────────────────────── */}
      {services.map((service, i) => {
        const Icon = ICON_MAP[service.iconName] ?? RiMegaphoneLine;
        const isEven = i % 2 === 0;
        const href = `/services/${service.slug}`;

        return (
          <section
            key={service.slug}
            className="py-16 sm:py-24 px-4 sm:px-6 md:px-8 lg:px-12 border-t"
            style={{ borderColor: "rgba(255,245,240,0.06)" }}
          >
            <div className="max-w-site mx-auto w-full">
              {/* Service header row */}
              <div className="flex items-start justify-between mb-10 sm:mb-14 gap-4">
                <div className="flex items-center gap-4">
                  <div
                    className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center shrink-0"
                    style={{
                      background: "rgba(255,90,31,0.1)",
                      border: "1px solid rgba(255,90,31,0.2)",
                    }}
                  >
                    <Icon size={18} style={{ color: "#FF5A1F" }} />
                  </div>
                  <span
                    className="text-xs font-medium tracking-[0.1em]"
                    style={{ color: "rgba(255,245,240,0.3)" }}
                  >
                    {service.number} / {totalCount}
                  </span>
                </div>
                <Link
                  href={href}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold transition-all duration-200 hover:gap-2.5 shrink-0"
                  style={{ color: "#FF5A1F" }}
                >
                  View service
                  <RiArrowRightLine size={12} className="-rotate-45" />
                </Link>
              </div>

              {/* Two-column layout */}
              <div
                className={`grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-center ${
                  !isEven ? "lg:[&>*:first-child]:order-2" : ""
                }`}
              >
                {/* Content */}
                <div>
                  <p
                    className="text-[10px] tracking-[0.2em] uppercase font-semibold mb-3"
                    style={{ color: "rgba(255,90,31,0.7)" }}
                  >
                    {service.tagline}
                  </p>
                  <AnimatedServiceHeading title={service.title} />
                  <p
                    className="text-sm sm:text-base leading-relaxed mb-8 max-w-lg"
                    style={{ color: "rgba(255,245,240,0.55)" }}
                  >
                    {service.description}
                  </p>

                  {/* Offerings list */}
                  <ul className="space-y-2.5 mb-8">
                    {service.offerings.map((item) => (
                      <li key={item} className="flex items-start gap-3">
                        <RiCheckLine
                          size={14}
                          className="shrink-0 mt-0.5"
                          style={{ color: "#FF5A1F" }}
                        />
                        <span
                          className="text-sm"
                          style={{ color: "rgba(255,245,240,0.6)" }}
                        >
                          {item}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {/* Stat + CTA */}
                  <div className="flex items-center gap-6 flex-wrap">
                    <div
                      className="rounded-2xl px-5 py-4"
                      style={{
                        background: "#111",
                        border: "1px solid rgba(255,90,31,0.12)",
                      }}
                    >
                      <p
                        className="text-2xl sm:text-3xl font-bold leading-none mb-1"
                        style={{
                          fontFamily: '"Hanson Bold", serif',
                          background:
                            "linear-gradient(120deg, #FFF5F0, #FF5A1F)",
                          WebkitBackgroundClip: "text",
                          WebkitTextFillColor: "transparent",
                        }}
                      >
                        {service.overviewStat.value}
                      </p>
                      <p
                        className="text-[10px] uppercase tracking-wider font-semibold"
                        style={{ color: "rgba(255,245,240,0.4)" }}
                      >
                        {service.overviewStat.label}
                      </p>
                    </div>
                    <Link
                      href={href}
                      className="inline-flex items-center gap-2 rounded-full pl-5 pr-2 py-2 text-xs font-semibold transition-all duration-300 hover:gap-3"
                      style={{
                        background: "linear-gradient(120deg, #0E0E0E, #FF5A1F)",
                        color: "#FFF5F0",
                      }}
                    >
                      Explore service
                      <span
                        className="flex items-center justify-center w-7 h-7 rounded-full"
                        style={{ background: "rgba(0,0,0,0.15)" }}
                      >
                        <RiArrowRightLine size={13} />
                      </span>
                    </Link>
                  </div>
                </div>

                {/* Animated Image Component */}
                <AnimatedServiceImage
                  src={service.cardImage}
                  alt={service.title}
                  number={service.number}
                />
              </div>
            </div>
          </section>
        );
      })}

      {/* ── Bottom CTA ─────────────────────────────────────────────── */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 md:px-8 lg:px-12">
        <div className="max-w-site mx-auto w-full">
          <div
            className="rounded-2xl md:rounded-3xl px-8 sm:px-16 py-16 sm:py-24 text-center"
            style={{
              background:
                "linear-gradient(120deg, #0E0E0E 0%, #1a0800 50%, #2d0e00 100%)",
              border: "1px solid rgba(255,90,31,0.2)",
            }}
          >
            <p
              className="text-[10px] tracking-[0.22em] uppercase font-semibold mb-5"
              style={{ color: "rgba(255,90,31,0.7)" }}
            >
              {pageCopy.bottomEyebrow}
            </p>
            <h2
              className="text-4xl sm:text-5xl md:text-6xl leading-[0.9] mb-5 max-w-3xl mx-auto"
              style={{ fontFamily: '"Hanson Bold", serif', color: "#FFF5F0" }}
            >
              {pageCopy.bottomTitle}
            </h2>
            <p
              className="text-sm sm:text-base max-w-xl mx-auto mb-10 leading-relaxed"
              style={{ color: "rgba(255,245,240,0.5)" }}
            >
              {pageCopy.bottomDescription}
            </p>
            <AuditModalTrigger
              label={pageCopy.bottomCtaLabel}
              className="inline-flex items-center gap-2 rounded-full pl-6 pr-2 py-2.5 text-sm font-semibold transition-all duration-300 hover:gap-3"
              style={{
                background: "linear-gradient(120deg, #0E0E0E, #FF5A1F)",
                color: "#FFF5F0",
              }}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
