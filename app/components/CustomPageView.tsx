import Link from "next/link";
import {
  RiAlertLine,
  RiCheckLine,
  RiCheckboxCircleLine,
  RiFlashlightLine,
  RiGlobalLine,
  RiInformationLine,
  RiMegaphoneLine,
  RiNotification3Line,
  RiPenNibLine,
  RiRobotLine,
  RiShieldCheckLine,
  RiSparkling2Line,
  RiStackLine,
  type RemixiconComponentType,
} from "@remixicon/react";
import { z } from "zod";
import type { ReactNode, CSSProperties } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import AuditCTA from "./AuditCTA";
import { PageBreadcrumbs } from "./SeoMarkup";
import type { BreadcrumbItem } from "@/lib/cms";
import {
  CustomPageCountdown,
  CustomPageFaqAccordion,
  CustomPageInlineForm,
  PageActionLink,
} from "./CustomPageForms";
import { MarkdownContent } from "@/lib/markdown";
import {
  PageBlockSchema,
  resolveCustomPageHeadingTags,
  type PageBlock,
  type PageHeadingTag,
  type PageIconName,
  type SiteSectionMap,
} from "@/lib/cms-schemas";
import type { CustomPage } from "@/app/generated/prisma/client";

const PAGE_ICON_MAP: Record<PageIconName, RemixiconComponentType> = {
  megaphone: RiMegaphoneLine,
  global: RiGlobalLine,
  "pen-nib": RiPenNibLine,
  robot: RiRobotLine,
  sparkles: RiSparkling2Line,
  shield: RiShieldCheckLine,
  bell: RiNotification3Line,
  check: RiCheckLine,
  bolt: RiFlashlightLine,
  layers: RiStackLine,
};

const TONE_STYLES = {
  accent: {
    bg: "rgba(255,90,31,0.10)",
    border: "rgba(255,90,31,0.32)",
    color: "#FF5A1F",
    Icon: RiNotification3Line,
  },
  info: {
    bg: "rgba(59,130,246,0.10)",
    border: "rgba(59,130,246,0.32)",
    color: "#60A5FA",
    Icon: RiInformationLine,
  },
  success: {
    bg: "rgba(34,197,94,0.10)",
    border: "rgba(34,197,94,0.32)",
    color: "#4ADE80",
    Icon: RiCheckboxCircleLine,
  },
  warning: {
    bg: "rgba(245,158,11,0.10)",
    border: "rgba(245,158,11,0.32)",
    color: "#FBBF24",
    Icon: RiAlertLine,
  },
} as const;

const BlocksArraySchema = z.array(PageBlockSchema);

interface CustomPageViewProps {
  page: CustomPage;
  navData: SiteSectionMap["site.nav"];
  footerData: SiteSectionMap["site.footer"];
  serviceLinks: Array<{ label: string; href: string }>;
  auditData: SiteSectionMap["home.audit"];
  isPreview?: boolean;
  breadcrumbs?: BreadcrumbItem[];
}

function PageHeading({
  as: Tag = "h2",
  className,
  style,
  children,
}: {
  as?: PageHeadingTag;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <Tag className={className} style={style}>
      {children}
    </Tag>
  );
}

function resolveVideoSource(rawUrl: string):
  | { kind: "direct"; src: string }
  | { kind: "iframe"; src: string } {
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.toLowerCase();
    if (host === "youtu.be") {
      const id = parsed.pathname.slice(1).split("/")[0];
      return { kind: "iframe", src: `https://www.youtube-nocookie.com/embed/${id}` };
    }
    if (host === "youtube.com" || host === "www.youtube.com") {
      const v = parsed.searchParams.get("v");
      if (v) {
        return { kind: "iframe", src: `https://www.youtube-nocookie.com/embed/${v}` };
      }
      if (parsed.pathname.startsWith("/embed/")) {
        return {
          kind: "iframe",
          src: `https://www.youtube-nocookie.com${parsed.pathname}`,
        };
      }
    }
    if (host === "www.youtube-nocookie.com") {
      return { kind: "iframe", src: rawUrl };
    }
    if (host === "vimeo.com") {
      const id = parsed.pathname.split("/").filter(Boolean)[0];
      return { kind: "iframe", src: `https://player.vimeo.com/video/${id}` };
    }
    if (host === "player.vimeo.com") {
      return { kind: "iframe", src: rawUrl };
    }
  } catch {
    // Fallback to direct video tag
  }
  return { kind: "direct", src: rawUrl };
}

function renderBlock(
  block: PageBlock,
  index: number,
  pageSlug: string,
  headingTag: PageHeadingTag
) {
  switch (block.type) {
    case "hero": {
      const centered = block.align === "center";
      return (
        <section
          key={index}
          className="relative min-h-[58vh] flex flex-col justify-end px-4 sm:px-6 md:px-8 lg:px-12 pb-16 sm:pb-24 pt-36 sm:pt-44 overflow-hidden"
        >
          {block.backgroundImage && (
            <div className="absolute inset-0 pointer-events-none">
              <img
                src={block.backgroundImage}
                alt={block.headingLines.join(" ")}
                className="w-full h-full object-cover object-center"
                style={{ filter: "brightness(0.6) saturate(0.85)" }}
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(to right, rgba(5,5,5,0.96) 0%, rgba(5,5,5,0.82) 45%, rgba(5,5,5,0.45) 100%)",
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-[#050505]" />
            </div>
          )}
          {!block.backgroundImage && (
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  "radial-gradient(ellipse at 50% 0%, rgba(255,90,31,0.14) 0%, transparent 65%)",
              }}
            />
          )}
          <div
            className={`relative z-10 max-w-site mx-auto w-full ${
              centered ? "text-center flex flex-col items-center" : ""
            }`}
          >
            {block.eyebrow && (
              <p
                className="text-[10px] sm:text-xs tracking-[0.22em] uppercase font-semibold mb-5"
                style={{ color: "#FF5A1F" }}
              >
                {block.eyebrow}
              </p>
            )}
            <PageHeading
              as={headingTag}
              className={`text-4xl sm:text-6xl md:text-7xl leading-[0.9] mb-6 ${
                centered ? "max-w-4xl" : "max-w-4xl"
              }`}
              style={{ fontFamily: '"Hanson Bold", serif', color: "#FFF5F0" }}
            >
              {block.headingLines.map((line, i) => (
                <span key={i} className="block">
                  {line}
                </span>
              ))}
            </PageHeading>
            {block.description && (
              <p
                className={`text-sm sm:text-base leading-relaxed mb-8 ${
                  centered ? "max-w-2xl" : "max-w-xl"
                }`}
                style={{ color: "rgba(255,245,240,0.68)" }}
              >
                {block.description}
              </p>
            )}
            {(block.primaryCta || block.secondaryCta) && (
              <div
                className={`flex flex-wrap items-center gap-4 ${
                  centered ? "justify-center" : ""
                }`}
              >
                {block.primaryCta && (
                  <PageActionLink
                    label={block.primaryCta.label}
                    href={block.primaryCta.href}
                    variant="primary"
                  />
                )}
                {block.secondaryCta && (
                  <PageActionLink
                    label={block.secondaryCta.label}
                    href={block.secondaryCta.href}
                    variant="secondary"
                  />
                )}
              </div>
            )}
          </div>
        </section>
      );
    }

    case "alert": {
      const tone = TONE_STYLES[block.tone];
      const ToneIcon = tone.Icon;
      return (
        <section
          key={index}
          className="py-6 px-4 sm:px-6 md:px-8 lg:px-12"
        >
          <div className="max-w-site mx-auto w-full">
            <div
              className="rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6"
              style={{
                background: tone.bg,
                border: `1px solid ${tone.border}`,
              }}
            >
              <div className="flex items-start gap-4">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                  style={{ background: "rgba(0,0,0,0.35)" }}
                >
                  <ToneIcon size={20} style={{ color: tone.color }} />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-3 mb-2">
                    {block.badge && (
                      <span
                        className="text-[10px] tracking-[0.2em] uppercase font-semibold"
                        style={{ color: tone.color }}
                      >
                        {block.badge}
                      </span>
                    )}
                    {block.timestamp && (
                      <span
                        className="text-xs"
                        style={{ color: "rgba(255,245,240,0.45)" }}
                      >
                        {block.timestamp}
                      </span>
                    )}
                  </div>
                  <PageHeading
                    as={headingTag}
                    className="text-lg sm:text-xl uppercase mb-1.5"
                    style={{
                      fontFamily: '"Hanson Bold", serif',
                      color: "#FFF5F0",
                    }}
                  >
                    {block.title}
                  </PageHeading>
                  <p
                    className="text-sm leading-relaxed"
                    style={{ color: "rgba(255,245,240,0.75)" }}
                  >
                    {block.message}
                  </p>
                </div>
              </div>
              {block.cta && (
                <div className="shrink-0">
                  <PageActionLink
                    label={block.cta.label}
                    href={block.cta.href}
                    variant="primary"
                  />
                </div>
              )}
            </div>
          </div>
        </section>
      );
    }

    case "markdown": {
      return (
        <section
          key={index}
          className="py-10 sm:py-14 px-4 sm:px-6 md:px-8 lg:px-12"
        >
          <div className="max-w-site mx-auto w-full">
            <div
              className={
                block.maxWidth === "wide" ? "w-full" : "max-w-3xl mx-auto"
              }
            >
              {block.eyebrow && (
                <p
                  className="text-[10px] tracking-[0.22em] uppercase font-semibold mb-3"
                  style={{ color: "#FF5A1F" }}
                >
                  {block.eyebrow}
                </p>
              )}
              {block.title && (
                <PageHeading
                  as={headingTag}
                  className="text-2xl sm:text-4xl leading-[0.95] mb-6"
                  style={{
                    fontFamily: '"Hanson Bold", serif',
                    color: "#FFF5F0",
                  }}
                >
                  {block.title}
                </PageHeading>
              )}
              <MarkdownContent content={block.content} />
            </div>
          </div>
        </section>
      );
    }

    case "stats": {
      const colClass =
        block.columns === 4
          ? "sm:grid-cols-2 lg:grid-cols-4"
          : block.columns === 2
            ? "sm:grid-cols-2"
            : "sm:grid-cols-3";
      return (
        <section
          key={index}
          className="py-12 sm:py-16 px-4 sm:px-6 md:px-8 lg:px-12"
        >
          <div className="max-w-site mx-auto w-full">
            {(block.eyebrow || block.title) && (
              <div className="mb-8">
                {block.eyebrow && (
                  <p
                    className="text-[10px] tracking-[0.22em] uppercase font-semibold mb-3"
                    style={{ color: "#FF5A1F" }}
                  >
                    {block.eyebrow}
                  </p>
                )}
                {block.title && (
                  <PageHeading
                    as={headingTag}
                    className="text-2xl sm:text-4xl leading-[0.95]"
                    style={{
                      fontFamily: '"Hanson Bold", serif',
                      color: "#FFF5F0",
                    }}
                  >
                    {block.title}
                  </PageHeading>
                )}
              </div>
            )}
            <div className={`grid grid-cols-1 ${colClass} gap-4`}>
              {block.items.map((stat, i) => (
                <div
                  key={`${stat.label}-${i}`}
                  className="rounded-2xl p-6 sm:p-8"
                  style={{
                    background: "#101010",
                    border: "1px solid rgba(255,90,31,0.14)",
                  }}
                >
                  <p
                    className="text-4xl sm:text-5xl font-bold mb-2 leading-none"
                    style={{
                      fontFamily: '"Hanson Bold", serif',
                      background: "linear-gradient(120deg, #FFF5F0, #FF5A1F)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                    }}
                  >
                    {stat.value}
                    {stat.suffix}
                  </p>
                  <p
                    className="text-xs sm:text-sm font-medium"
                    style={{ color: "rgba(255,245,240,0.75)" }}
                  >
                    {stat.label}
                  </p>
                  {stat.description && (
                    <p
                      className="text-xs mt-1.5 leading-relaxed"
                      style={{ color: "rgba(255,245,240,0.48)" }}
                    >
                      {stat.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case "cards": {
      const colClass =
        block.columns === 1
          ? "grid-cols-1 max-w-4xl mx-auto"
          : block.columns === 2
            ? "grid-cols-1 md:grid-cols-2"
            : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";
      return (
        <section
          key={index}
          className="py-12 sm:py-16 px-4 sm:px-6 md:px-8 lg:px-12"
        >
          <div className="max-w-site mx-auto w-full">
            {(block.eyebrow || block.title || block.description) && (
              <div className="mb-10 max-w-3xl">
                {block.eyebrow && (
                  <p
                    className="text-[10px] tracking-[0.22em] uppercase font-semibold mb-3"
                    style={{ color: "#FF5A1F" }}
                  >
                    {block.eyebrow}
                  </p>
                )}
                {block.title && (
                  <PageHeading
                    as={headingTag}
                    className="text-3xl sm:text-4xl md:text-5xl leading-[0.92] mb-4"
                    style={{
                      fontFamily: '"Hanson Bold", serif',
                      color: "#FFF5F0",
                    }}
                  >
                    {block.title}
                  </PageHeading>
                )}
                {block.description && (
                  <p
                    className="text-sm sm:text-base leading-relaxed"
                    style={{ color: "rgba(255,245,240,0.6)" }}
                  >
                    {block.description}
                  </p>
                )}
              </div>
            )}
            <div className={`grid ${colClass} gap-5`}>
              {block.items.map((card, i) => {
                const CardIcon = card.iconName
                  ? PAGE_ICON_MAP[card.iconName]
                  : null;
                return (
                  <div
                    key={`${card.title}-${i}`}
                    className="rounded-2xl overflow-hidden flex flex-col justify-between"
                    style={{
                      background: "#0E0E0E",
                      border: "1px solid rgba(255,90,31,0.12)",
                    }}
                  >
                    <div>
                      {card.image && (
                        <div className="relative aspect-[16/10] w-full overflow-hidden">
                          <img
                            src={card.image}
                            alt={card.title}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        </div>
                      )}
                      <div className="p-6 sm:p-7">
                        <div className="flex items-center justify-between gap-2 mb-4">
                          {CardIcon ? (
                            <div
                              className="w-9 h-9 rounded-xl flex items-center justify-center"
                              style={{
                                background: "rgba(255,90,31,0.12)",
                                border: "1px solid rgba(255,90,31,0.2)",
                              }}
                            >
                              <CardIcon
                                size={18}
                                style={{ color: "#FF5A1F" }}
                              />
                            </div>
                          ) : card.badge ? (
                            <span
                              className="text-[10px] tracking-[0.18em] uppercase font-semibold"
                              style={{ color: "#FF5A1F" }}
                            >
                              {card.badge}
                            </span>
                          ) : (
                            <span />
                          )}
                          {card.tag && (
                            <span
                              className="text-[10px] tracking-widest uppercase px-2.5 py-0.5 rounded-full"
                              style={{
                                background: "rgba(255,245,240,0.06)",
                                color: "rgba(255,245,240,0.6)",
                              }}
                            >
                              {card.tag}
                            </span>
                          )}
                        </div>
                        <PageHeading
                          as={headingTag === "h1" || !block.title ? "h2" : "h3"}
                          className="text-base sm:text-lg uppercase mb-2 leading-tight"
                          style={{
                            fontFamily: '"Hanson Bold", serif',
                            color: "#FFF5F0",
                          }}
                        >
                          {card.title}
                        </PageHeading>
                        <p
                          className="text-xs sm:text-sm leading-relaxed"
                          style={{ color: "rgba(255,245,240,0.58)" }}
                        >
                          {card.body}
                        </p>
                        {card.bullets && card.bullets.length > 0 && (
                          <ul className="mt-4 space-y-1.5">
                            {card.bullets.map((b, bi) => (
                              <li
                                key={bi}
                                className="flex items-start gap-2 text-xs"
                                style={{ color: "rgba(255,245,240,0.6)" }}
                              >
                                <RiCheckLine
                                  size={13}
                                  className="shrink-0 mt-0.5"
                                  style={{ color: "#FF5A1F" }}
                                />
                                <span>{b}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                    {card.href && card.ctaLabel && (
                      <div className="px-6 sm:px-7 pb-6">
                        <PageActionLink
                          label={card.ctaLabel}
                          href={card.href}
                          variant="primary"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      );
    }

    case "pricing": {
      const colClass =
        block.tiers.length === 1
          ? "max-w-md mx-auto grid-cols-1"
          : block.tiers.length === 2
            ? "max-w-4xl mx-auto grid-cols-1 md:grid-cols-2"
            : "grid-cols-1 lg:grid-cols-3";
      return (
        <section
          key={index}
          className="py-12 sm:py-16 px-4 sm:px-6 md:px-8 lg:px-12"
        >
          <div className="max-w-site mx-auto w-full">
            {(block.eyebrow || block.title || block.description) && (
              <div className="mb-12 text-center max-w-2xl mx-auto">
                {block.eyebrow && (
                  <p
                    className="text-[10px] tracking-[0.22em] uppercase font-semibold mb-3"
                    style={{ color: "#FF5A1F" }}
                  >
                    {block.eyebrow}
                  </p>
                )}
                {block.title && (
                  <PageHeading
                    as={headingTag}
                    className="text-3xl sm:text-4xl md:text-5xl leading-[0.92] mb-4"
                    style={{
                      fontFamily: '"Hanson Bold", serif',
                      color: "#FFF5F0",
                    }}
                  >
                    {block.title}
                  </PageHeading>
                )}
                {block.description && (
                  <p
                    className="text-sm sm:text-base leading-relaxed"
                    style={{ color: "rgba(255,245,240,0.6)" }}
                  >
                    {block.description}
                  </p>
                )}
              </div>
            )}
            <div className={`grid ${colClass} gap-6`}>
              {block.tiers.map((tier, i) => (
                <div
                  key={`${tier.name}-${i}`}
                  className="rounded-3xl p-7 sm:p-8 flex flex-col justify-between"
                  style={{
                    background: tier.highlighted
                      ? "linear-gradient(155deg, #1a0900 0%, #0E0E0E 100%)"
                      : "#0E0E0E",
                    border: tier.highlighted
                      ? "1px solid rgba(255,90,31,0.45)"
                      : "1px solid rgba(255,245,240,0.08)",
                  }}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <PageHeading
                        as={headingTag === "h1" || !block.title ? "h2" : "h3"}
                        className="text-base sm:text-lg uppercase"
                        style={{
                          fontFamily: '"Hanson Bold", serif',
                          color: "#FFF5F0",
                        }}
                      >
                        {tier.name}
                      </PageHeading>
                      {tier.badge && (
                        <span
                          className="text-[10px] tracking-[0.18em] uppercase font-semibold px-3 py-1 rounded-full"
                          style={{
                            background: "rgba(255,90,31,0.14)",
                            color: "#FF5A1F",
                          }}
                        >
                          {tier.badge}
                        </span>
                      )}
                    </div>
                    <div className="flex items-baseline gap-2 mb-4">
                      <span
                        className="text-4xl sm:text-5xl font-bold"
                        style={{
                          fontFamily: '"Hanson Bold", serif',
                          color: "#FFF5F0",
                        }}
                      >
                        {tier.price}
                      </span>
                      {tier.period && (
                        <span
                          className="text-xs"
                          style={{ color: "rgba(255,245,240,0.45)" }}
                        >
                          {tier.period}
                        </span>
                      )}
                    </div>
                    <p
                      className="text-xs sm:text-sm leading-relaxed mb-6"
                      style={{ color: "rgba(255,245,240,0.6)" }}
                    >
                      {tier.description}
                    </p>
                    <ul className="space-y-2.5 mb-8">
                      {tier.features.map((feat, fi) => (
                        <li
                          key={fi}
                          className="flex items-start gap-2.5 text-xs sm:text-sm"
                          style={{ color: "rgba(255,245,240,0.75)" }}
                        >
                          <RiCheckLine
                            size={15}
                            className="shrink-0 mt-0.5"
                            style={{ color: "#FF5A1F" }}
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <PageActionLink
                    label={tier.ctaLabel}
                    href={tier.ctaUrl}
                    variant="primary"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case "steps": {
      return (
        <section
          key={index}
          className="py-12 sm:py-16 px-4 sm:px-6 md:px-8 lg:px-12"
        >
          <div className="max-w-site mx-auto w-full">
            {(block.eyebrow || block.title || block.description) && (
              <div className="mb-10 max-w-3xl">
                {block.eyebrow && (
                  <p
                    className="text-[10px] tracking-[0.22em] uppercase font-semibold mb-3"
                    style={{ color: "#FF5A1F" }}
                  >
                    {block.eyebrow}
                  </p>
                )}
                {block.title && (
                  <PageHeading
                    as={headingTag}
                    className="text-3xl sm:text-4xl leading-[0.95] mb-3"
                    style={{
                      fontFamily: '"Hanson Bold", serif',
                      color: "#FFF5F0",
                    }}
                  >
                    {block.title}
                  </PageHeading>
                )}
                {block.description && (
                  <p
                    className="text-sm sm:text-base"
                    style={{ color: "rgba(255,245,240,0.58)" }}
                  >
                    {block.description}
                  </p>
                )}
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {block.items.map((step, i) => (
                <div
                  key={`${step.number}-${i}`}
                  className="rounded-2xl p-6 sm:p-8"
                  style={{
                    background: "#101010",
                    border: "1px solid rgba(255,90,31,0.12)",
                  }}
                >
                  <p
                    className="text-xs font-semibold tracking-[0.2em] uppercase mb-3"
                    style={{ color: "#FF5A1F" }}
                  >
                    {step.number}
                  </p>
                  <PageHeading
                    as={headingTag === "h1" || !block.title ? "h2" : "h3"}
                    className="text-lg uppercase mb-2"
                    style={{
                      fontFamily: '"Hanson Bold", serif',
                      color: "#FFF5F0",
                    }}
                  >
                    {step.title}
                  </PageHeading>
                  <p
                    className="text-xs sm:text-sm leading-relaxed"
                    style={{ color: "rgba(255,245,240,0.6)" }}
                  >
                    {step.body}
                  </p>
                  {step.tags && step.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-4">
                      {step.tags.map((tag, ti) => (
                        <span
                          key={ti}
                          className="text-[10px] px-2.5 py-1 rounded-full"
                          style={{
                            background: "rgba(255,90,31,0.08)",
                            color: "rgba(255,245,240,0.68)",
                            border: "1px solid rgba(255,90,31,0.16)",
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case "faqs": {
      return (
        <section
          key={index}
          className="py-12 sm:py-16 px-4 sm:px-6 md:px-8 lg:px-12"
        >
          <div className="max-w-3xl mx-auto w-full">
            {block.eyebrow && (
              <p
                className="text-[10px] tracking-[0.22em] uppercase font-semibold mb-3"
                style={{ color: "#FF5A1F" }}
              >
                {block.eyebrow}
              </p>
            )}
            {block.title && (
              <PageHeading
                as={headingTag}
                className="text-2xl sm:text-4xl leading-[0.95] mb-8"
                style={{
                  fontFamily: '"Hanson Bold", serif',
                  color: "#FFF5F0",
                }}
              >
                {block.title}
              </PageHeading>
            )}
            <CustomPageFaqAccordion items={block.items} />
          </div>
        </section>
      );
    }

    case "gallery": {
      const colClass =
        block.columns === 1
          ? "grid-cols-1"
          : block.columns === 3
            ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
            : "grid-cols-1 sm:grid-cols-2";
      return (
        <section
          key={index}
          className="py-12 sm:py-16 px-4 sm:px-6 md:px-8 lg:px-12"
        >
          <div className="max-w-site mx-auto w-full">
            {(block.eyebrow || block.title) && (
              <div className="mb-8">
                {block.eyebrow && (
                  <p
                    className="text-[10px] tracking-[0.22em] uppercase font-semibold mb-3"
                    style={{ color: "#FF5A1F" }}
                  >
                    {block.eyebrow}
                  </p>
                )}
                {block.title && (
                  <PageHeading
                    as={headingTag}
                    className="text-2xl sm:text-4xl leading-[0.95]"
                    style={{
                      fontFamily: '"Hanson Bold", serif',
                      color: "#FFF5F0",
                    }}
                  >
                    {block.title}
                  </PageHeading>
                )}
              </div>
            )}
            <div className={`grid ${colClass} gap-4`}>
              {block.items.map((img, i) => {
                const content = (
                  <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-[#101010]">
                    <img
                      src={img.src}
                      alt={img.alt}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    {img.caption && (
                      <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
                        <p
                          className="text-xs uppercase tracking-widest font-semibold"
                          style={{ color: "#FFF5F0" }}
                        >
                          {img.caption}
                        </p>
                      </div>
                    )}
                  </div>
                );

                if (img.href) {
                  return (
                    <Link
                      key={`${img.src}-${i}`}
                      href={img.href}
                      className="group block"
                    >
                      {content}
                    </Link>
                  );
                }
                return <div key={`${img.src}-${i}`}>{content}</div>;
              })}
            </div>
          </div>
        </section>
      );
    }

    case "split": {
      const imageFirst = block.imagePosition === "left";
      return (
        <section
          key={index}
          className="py-12 sm:py-16 px-4 sm:px-6 md:px-8 lg:px-12"
        >
          <div className="max-w-site mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center">
            <div className={imageFirst ? "lg:order-1" : "lg:order-2"}>
              <div className="relative aspect-[4/3] rounded-3xl overflow-hidden bg-[#101010]">
                <img
                  src={block.image}
                  alt={block.imageAlt ?? block.title}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
            </div>
            <div className={imageFirst ? "lg:order-2" : "lg:order-1"}>
              {block.eyebrow && (
                <p
                  className="text-[10px] tracking-[0.22em] uppercase font-semibold mb-4"
                  style={{ color: "#FF5A1F" }}
                >
                  {block.eyebrow}
                </p>
              )}
              <PageHeading
                as={headingTag}
                className="text-3xl sm:text-4xl md:text-5xl leading-[0.92] mb-5"
                style={{
                  fontFamily: '"Hanson Bold", serif',
                  color: "#FFF5F0",
                }}
              >
                {block.title}
              </PageHeading>
              <p
                className="text-sm sm:text-base leading-relaxed mb-6"
                style={{ color: "rgba(255,245,240,0.65)" }}
              >
                {block.body}
              </p>
              {block.bullets && block.bullets.length > 0 && (
                <ul className="space-y-2.5 mb-8">
                  {block.bullets.map((b, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 text-xs sm:text-sm"
                      style={{ color: "rgba(255,245,240,0.75)" }}
                    >
                      <RiCheckLine
                        size={15}
                        className="shrink-0 mt-0.5"
                        style={{ color: "#FF5A1F" }}
                      />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
              {block.cta && (
                <PageActionLink
                  label={block.cta.label}
                  href={block.cta.href}
                  variant="primary"
                />
              )}
            </div>
          </div>
        </section>
      );
    }

    case "cta": {
      return (
        <section
          key={index}
          className="py-12 sm:py-16 px-4 sm:px-6 md:px-8 lg:px-12"
        >
          <div className="max-w-site mx-auto w-full">
            <div
              className="rounded-3xl px-8 sm:px-16 py-16 sm:py-20 text-center"
              style={{
                background:
                  "linear-gradient(120deg, #0E0E0E 0%, #1a0800 50%, #2d0e00 100%)",
                border: "1px solid rgba(255,90,31,0.22)",
              }}
            >
              {block.eyebrow && (
                <p
                  className="text-[10px] tracking-[0.22em] uppercase font-semibold mb-4"
                  style={{ color: "rgba(255,90,31,0.8)" }}
                >
                  {block.eyebrow}
                </p>
              )}
              <PageHeading
                as={headingTag}
                className="text-3xl sm:text-5xl md:text-6xl leading-[0.9] mb-5 max-w-3xl mx-auto"
                style={{
                  fontFamily: '"Hanson Bold", serif',
                  color: "#FFF5F0",
                }}
              >
                {block.title}
              </PageHeading>
              {block.description && (
                <p
                  className="text-sm sm:text-base max-w-xl mx-auto mb-10 leading-relaxed"
                  style={{ color: "rgba(255,245,240,0.58)" }}
                >
                  {block.description}
                </p>
              )}
              <div className="flex flex-wrap items-center justify-center gap-4">
                <PageActionLink
                  label={block.primaryCta.label}
                  href={block.primaryCta.href}
                  variant="primary"
                />
                {block.secondaryCta && (
                  <PageActionLink
                    label={block.secondaryCta.label}
                    href={block.secondaryCta.href}
                    variant="secondary"
                  />
                )}
              </div>
            </div>
          </div>
        </section>
      );
    }

    case "form": {
      return (
        <section
          key={index}
          className="py-12 sm:py-16 px-4 sm:px-6 md:px-8 lg:px-12"
        >
          <div className="max-w-site mx-auto w-full">
            <div
              className="rounded-3xl p-8 sm:p-12"
              style={{
                background: "#0B0B0B",
                border: "1px solid rgba(255,90,31,0.16)",
              }}
            >
              {(block.eyebrow || block.title || block.description) && (
                <div className="text-center max-w-xl mx-auto mb-8">
                  {block.eyebrow && (
                    <p
                      className="text-[10px] tracking-[0.22em] uppercase font-semibold mb-3"
                      style={{ color: "#FF5A1F" }}
                    >
                      {block.eyebrow}
                    </p>
                  )}
                  {block.title && (
                    <PageHeading
                      as={headingTag}
                      className="text-2xl sm:text-4xl leading-[0.95] mb-3"
                      style={{
                        fontFamily: '"Hanson Bold", serif',
                        color: "#FFF5F0",
                      }}
                    >
                      {block.title}
                    </PageHeading>
                  )}
                  {block.description && (
                    <p
                      className="text-sm leading-relaxed"
                      style={{ color: "rgba(255,245,240,0.58)" }}
                    >
                      {block.description}
                    </p>
                  )}
                </div>
              )}
              <CustomPageInlineForm
                variant={block.variant}
                pageSlug={pageSlug}
                formTitle={block.formTitle ?? block.title}
                fields={block.fields}
                submitLabel={block.submitLabel}
                successTitle={block.successTitle}
                successMessage={block.successMessage}
              />
            </div>
          </div>
        </section>
      );
    }

    case "video": {
      const resolved = resolveVideoSource(block.videoUrl);
      return (
        <section
          key={index}
          className="py-12 sm:py-16 px-4 sm:px-6 md:px-8 lg:px-12"
        >
          <div className="max-w-site mx-auto w-full">
            {(block.eyebrow || block.title || block.description) && (
              <div className="mb-8 max-w-2xl">
                {block.eyebrow && (
                  <p
                    className="text-[10px] tracking-[0.22em] uppercase font-semibold mb-3"
                    style={{ color: "#FF5A1F" }}
                  >
                    {block.eyebrow}
                  </p>
                )}
                {block.title && (
                  <PageHeading
                    as={headingTag}
                    className="text-2xl sm:text-4xl leading-[0.95] mb-3"
                    style={{
                      fontFamily: '"Hanson Bold", serif',
                      color: "#FFF5F0",
                    }}
                  >
                    {block.title}
                  </PageHeading>
                )}
                {block.description && (
                  <p
                    className="text-sm sm:text-base leading-relaxed"
                    style={{ color: "rgba(255,245,240,0.6)" }}
                  >
                    {block.description}
                  </p>
                )}
              </div>
            )}
            <div
              className="aspect-video w-full rounded-3xl overflow-hidden bg-[#101010]"
              style={{ border: "1px solid rgba(255,90,31,0.16)" }}
            >
              {resolved.kind === "iframe" ? (
                <iframe
                  src={resolved.src}
                  title={block.title ?? "Video showcase"}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video
                  src={resolved.src}
                  poster={block.posterImage ?? undefined}
                  controls
                  autoPlay={block.autoplayMuted}
                  muted={block.autoplayMuted}
                  loop={block.autoplayMuted}
                  playsInline
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            {block.caption && (
              <p
                className="text-xs mt-3 text-center"
                style={{ color: "rgba(255,245,240,0.45)" }}
              >
                {block.caption}
              </p>
            )}
          </div>
        </section>
      );
    }

    case "testimonials": {
      const colClass =
        block.columns === 1
          ? "grid-cols-1 max-w-3xl"
          : block.columns === 2
            ? "grid-cols-1 md:grid-cols-2"
            : "grid-cols-1 md:grid-cols-3";
      return (
        <section
          key={index}
          className="py-12 sm:py-16 px-4 sm:px-6 md:px-8 lg:px-12"
        >
          <div className="max-w-site mx-auto w-full">
            {(block.eyebrow || block.title || block.description) && (
              <div className="mb-10 max-w-2xl">
                {block.eyebrow && (
                  <p
                    className="text-[10px] tracking-[0.22em] uppercase font-semibold mb-3"
                    style={{ color: "#FF5A1F" }}
                  >
                    {block.eyebrow}
                  </p>
                )}
                {block.title && (
                  <PageHeading
                    as={headingTag}
                    className="text-2xl sm:text-4xl leading-[0.95] mb-3"
                    style={{
                      fontFamily: '"Hanson Bold", serif',
                      color: "#FFF5F0",
                    }}
                  >
                    {block.title}
                  </PageHeading>
                )}
                {block.description && (
                  <p
                    className="text-sm sm:text-base leading-relaxed"
                    style={{ color: "rgba(255,245,240,0.6)" }}
                  >
                    {block.description}
                  </p>
                )}
              </div>
            )}
            <div className={`grid ${colClass} gap-5`}>
              {block.items.map((item, i) => (
                <div
                  key={`${item.author}-${i}`}
                  className="rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-6"
                  style={{
                    background: "#0B0B0B",
                    border: "1px solid rgba(255,90,31,0.14)",
                  }}
                >
                  <div>
                    {item.metricBadge && (
                      <span
                        className="inline-block rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-widest mb-4"
                        style={{
                          background: "rgba(255,90,31,0.14)",
                          color: "#FF5A1F",
                        }}
                      >
                        {item.metricBadge}
                      </span>
                    )}
                    <p
                      className="text-sm sm:text-base leading-relaxed"
                      style={{ color: "rgba(255,245,240,0.84)" }}
                    >
                      &ldquo;{item.quote}&rdquo;
                    </p>
                  </div>
                  <div className="flex items-center gap-3 pt-4 border-t border-white/10">
                    {item.avatar && (
                      <img
                        src={item.avatar}
                        alt={item.author}
                        className="w-10 h-10 rounded-full object-cover shrink-0"
                        loading="lazy"
                      />
                    )}
                    <div>
                      <p
                        className="text-xs font-semibold uppercase tracking-wider"
                        style={{ color: "#FFF5F0" }}
                      >
                        {item.author}
                      </p>
                      {(item.role || item.company) && (
                        <p
                          className="text-xs"
                          style={{ color: "rgba(255,245,240,0.5)" }}
                        >
                          {[item.role, item.company].filter(Boolean).join(" · ")}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case "comparison": {
      return (
        <section
          key={index}
          className="py-12 sm:py-16 px-4 sm:px-6 md:px-8 lg:px-12"
        >
          <div className="max-w-site mx-auto w-full">
            {(block.eyebrow || block.title || block.description) && (
              <div className="mb-10 max-w-2xl">
                {block.eyebrow && (
                  <p
                    className="text-[10px] tracking-[0.22em] uppercase font-semibold mb-3"
                    style={{ color: "#FF5A1F" }}
                  >
                    {block.eyebrow}
                  </p>
                )}
                {block.title && (
                  <PageHeading
                    as={headingTag}
                    className="text-2xl sm:text-4xl leading-[0.95] mb-3"
                    style={{
                      fontFamily: '"Hanson Bold", serif',
                      color: "#FFF5F0",
                    }}
                  >
                    {block.title}
                  </PageHeading>
                )}
                {block.description && (
                  <p
                    className="text-sm sm:text-base leading-relaxed"
                    style={{ color: "rgba(255,245,240,0.6)" }}
                  >
                    {block.description}
                  </p>
                )}
              </div>
            )}
            <div
              className="rounded-3xl overflow-hidden"
              style={{
                background: "#0B0B0B",
                border: "1px solid rgba(255,90,31,0.16)",
              }}
            >
              <div
                className="grid grid-cols-3 gap-4 px-5 sm:px-8 py-4 text-[11px] font-semibold uppercase tracking-[0.15em]"
                style={{
                  background: "rgba(255,245,240,0.03)",
                  borderBottom: "1px solid rgba(255,245,240,0.08)",
                }}
              >
                <span style={{ color: "rgba(255,245,240,0.45)" }}>Capability</span>
                <span style={{ color: "rgba(255,245,240,0.55)" }}>{block.leftLabel}</span>
                <span style={{ color: "#FF5A1F" }}>{block.rightLabel}</span>
              </div>
              {block.rows.map((row, i) => (
                <div
                  key={`${row.feature}-${i}`}
                  className="grid grid-cols-3 gap-4 px-5 sm:px-8 py-4 text-xs sm:text-sm items-center border-t"
                  style={{ borderColor: "rgba(255,245,240,0.06)" }}
                >
                  <span className="font-medium" style={{ color: "#FFF5F0" }}>
                    {row.feature}
                  </span>
                  <span style={{ color: "rgba(255,245,240,0.5)" }}>{row.leftValue}</span>
                  <span
                    className="font-semibold"
                    style={{
                      color: row.highlightRight ? "#FF5A1F" : "rgba(255,245,240,0.88)",
                    }}
                  >
                    {row.rightValue}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case "countdown": {
      return (
        <section
          key={index}
          className="py-12 sm:py-16 px-4 sm:px-6 md:px-8 lg:px-12"
        >
          <div className="max-w-site mx-auto w-full">
            <div
              className="rounded-3xl px-6 sm:px-14 py-12 sm:py-16 text-center"
              style={{
                background:
                  "linear-gradient(120deg, #0E0E0E 0%, #160902 55%, #0E0E0E 100%)",
                border: "1px solid rgba(255,90,31,0.22)",
              }}
            >
              {block.eyebrow && (
                <p
                  className="text-[10px] tracking-[0.22em] uppercase font-semibold mb-3"
                  style={{ color: "#FF5A1F" }}
                >
                  {block.eyebrow}
                </p>
              )}
              <PageHeading
                as={headingTag}
                className="text-2xl sm:text-4xl md:text-5xl leading-[0.95] mb-4 max-w-2xl mx-auto"
                style={{
                  fontFamily: '"Hanson Bold", serif',
                  color: "#FFF5F0",
                }}
              >
                {block.title}
              </PageHeading>
              {block.description && (
                <p
                  className="text-sm sm:text-base max-w-xl mx-auto mb-8 leading-relaxed"
                  style={{ color: "rgba(255,245,240,0.6)" }}
                >
                  {block.description}
                </p>
              )}
              <CustomPageCountdown
                targetIso={block.targetIso}
                expiredLabel={block.expiredLabel}
              />
              {block.cta && (
                <div className="mt-8 flex justify-center">
                  <PageActionLink
                    label={block.cta.label}
                    href={block.cta.href}
                    variant="primary"
                  />
                </div>
              )}
            </div>
          </div>
        </section>
      );
    }

    case "embed": {
      return (
        <section
          key={index}
          className="py-12 sm:py-16 px-4 sm:px-6 md:px-8 lg:px-12"
        >
          <div className="max-w-site mx-auto w-full">
            {(block.eyebrow || block.title || block.description) && (
              <div className="mb-8 max-w-2xl">
                {block.eyebrow && (
                  <p
                    className="text-[10px] tracking-[0.22em] uppercase font-semibold mb-3"
                    style={{ color: "#FF5A1F" }}
                  >
                    {block.eyebrow}
                  </p>
                )}
                {block.title && (
                  <PageHeading
                    as={headingTag}
                    className="text-2xl sm:text-4xl leading-[0.95] mb-3"
                    style={{
                      fontFamily: '"Hanson Bold", serif',
                      color: "#FFF5F0",
                    }}
                  >
                    {block.title}
                  </PageHeading>
                )}
                {block.description && (
                  <p
                    className="text-sm sm:text-base leading-relaxed"
                    style={{ color: "rgba(255,245,240,0.6)" }}
                  >
                    {block.description}
                  </p>
                )}
              </div>
            )}
            <div
              className="w-full rounded-3xl overflow-hidden bg-[#101010]"
              style={{
                border: "1px solid rgba(255,90,31,0.16)",
                height: `${block.height}px`,
              }}
            >
              <iframe
                src={block.embedUrl}
                title={block.title ?? "Embedded widget"}
                className="w-full h-full"
                loading="lazy"
              />
            </div>
          </div>
        </section>
      );
    }
  }
}

/** Shared presenter for composable CustomPage routes and signed draft previews. */
export function CustomPageView({
  page,
  navData,
  footerData,
  serviceLinks,
  auditData,
  isPreview = false,
  breadcrumbs,
}: CustomPageViewProps) {
  const parsed = BlocksArraySchema.safeParse(page.sections);
  const blocks = parsed.success ? parsed.data : [];
  const headingTags = resolveCustomPageHeadingTags(blocks);
  const startsWithHero = blocks[0]?.type === "hero";

  return (
    <>
      <Navbar data={navData} />
      <main
        className={`min-h-screen bg-[#050505] pb-20 ${
          startsWithHero ? "" : "pt-28 sm:pt-32"
        }`}
      >
        {breadcrumbs && breadcrumbs.length > 1 && (
          <div
            className={
              startsWithHero
                ? "pt-24 sm:pt-28 -mb-14 relative z-20 px-4 sm:px-6 md:px-8 lg:px-12"
                : "px-4 sm:px-6 md:px-8 lg:px-12 pb-6"
            }
          >
            <div className="max-w-site mx-auto">
              <PageBreadcrumbs trail={breadcrumbs} />
            </div>
          </div>
        )}

        {isPreview &&
          (page.status !== "PUBLISHED" ||
            (page.publishedAt && new Date(page.publishedAt) > new Date())) && (
          <div
            className={`${
              startsWithHero ? "pt-28" : ""
            } px-4 sm:px-6 md:px-8 lg:px-12 pb-4`}
          >
            <div
              className="max-w-site mx-auto rounded-2xl px-4 py-3 text-xs flex items-center justify-between gap-3"
              style={{
                background: "rgba(255,90,31,0.12)",
                border: "1px solid rgba(255,90,31,0.3)",
                color: "#FFF5F0",
              }}
            >
              <span>
                <strong style={{ color: "#FF5A1F" }}>
                  {page.status !== "PUBLISHED"
                    ? `${page.status} PREVIEW`
                    : "SCHEDULED PREVIEW"}
                </strong>{" "}
                — This page at /{page.slug} is not yet publicly visible.
              </span>
            </div>
          </div>
        )}

        {blocks.map((block, index) =>
          renderBlock(block, index, page.slug, headingTags[index] ?? "h2")
        )}
      </main>
      {page.showAuditFooterBanner && <AuditCTA data={auditData} />}
      <Footer data={footerData} serviceLinks={serviceLinks} />
    </>
  );
}
