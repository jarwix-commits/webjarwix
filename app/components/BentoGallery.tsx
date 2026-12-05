"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Flip } from "gsap/Flip";
import Image from "next/image";
import Link from "next/link";
import {
  RiMegaphoneLine,
  RiGlobalLine,
  RiPenNibLine,
  RiRobotLine,
  RiArrowRightLine,
  type RemixiconComponentType,
} from "@remixicon/react";
import { DEFAULT_SECTIONS } from "@/lib/cms-defaults";
import type { ServiceIconName, SiteSectionMap } from "@/lib/cms-schemas";
import { revealMotionElements, useMotionPreference } from "./MotionProvider";

gsap.registerPlugin(useGSAP, ScrollTrigger, Flip);

const ICON_MAP: Record<ServiceIconName, RemixiconComponentType> = {
  megaphone: RiMegaphoneLine,
  global: RiGlobalLine,
  "pen-nib": RiPenNibLine,
  robot: RiRobotLine,
};

const CARD_SLOTS = [
  {
    cls: "bfc-dm",
    mobileClass: "h-44 col-start-1 col-end-3 row-start-2",
    sizes: "(max-width: 640px) 100vw, 50vw",
    priority: true,
    overlay: "from-black/42 via-black/10 to-transparent",
    iconBoxClass: "w-6 h-6 sm:w-7 sm:h-7 rounded-lg mb-2",
    iconSize: 12,
    titleClass: "uppercase text-xs font-semibold leading-tight",
    subClass: "text-[10px] mt-0.5",
  },
  {
    cls: "bfc-auto",
    mobileClass: "h-44 col-start-1 col-end-3 row-start-3",
    sizes: "(max-width: 640px) 100vw, 50vw",
    priority: false,
    overlay: "from-black/42 via-black/10 to-transparent",
    iconBoxClass: "w-6 h-6 sm:w-7 sm:h-7 rounded-lg mb-2",
    iconSize: 12,
    titleClass: "uppercase text-xs font-semibold leading-tight",
    subClass: "text-[10px] mt-0.5",
  },
  {
    cls: "bfc-web",
    mobileClass: "h-36 col-start-1 row-start-4",
    sizes: "(max-width: 640px) 50vw, 25vw",
    priority: false,
    overlay: "from-black/60 via-black/20 to-transparent",
    iconBoxClass: "w-7 h-7 rounded-xl mb-2",
    iconSize: 14,
    titleClass: "uppercase text-[11px] font-semibold leading-tight mb-1",
    subClass: "text-[10px]",
  },
  {
    cls: "bfc-creat",
    mobileClass: "h-36 col-start-2 row-start-4",
    sizes: "(max-width: 640px) 50vw, 25vw",
    priority: false,
    overlay: "from-black/60 via-black/20 to-transparent",
    iconBoxClass: "w-7 h-7 rounded-xl mb-2",
    iconSize: 14,
    titleClass: "uppercase text-[11px] font-semibold leading-tight mb-1",
    subClass: "text-[10px]",
  },
] as const;

export default function BentoGallery({
  data = DEFAULT_SECTIONS["home.bento"],
}: {
  data?: SiteSectionMap["home.bento"];
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const { reduceMotion } = useMotionPreference();

  useGSAP(
    () => {
      const grid = gridRef.current;
      if (!grid) return;

      // ── Reduced motion ──────────────────────────────────────
      if (reduceMotion) {
        grid.classList.add("bento-final");
        revealMotionElements(sectionRef.current, ".bg-heading-word, .bg-card");
        return () => grid.classList.remove("bento-final");
      }

      // ── Heading: always animate on scroll ──────────────────
      gsap.fromTo(
        ".bg-heading-word",
        { y: 45, opacity: 0 },
        {
          y: 0, opacity: 1, duration: 0.75, ease: "power3.out", stagger: 0.08,
          scrollTrigger: { trigger: ".bg-heading", start: "top 83%" },
        }
      );

      // ── Mobile: stagger reveal, no Flip ────────────────────
      if (window.innerWidth < 640) {
        gsap.fromTo(
          ".bg-card",
          { scale: 0.88, opacity: 0 },
          {
            scale: 1, opacity: 1, duration: 0.6, ease: "back.out(1.2)",
            stagger: { each: 0.07, from: "center" },
            scrollTrigger: { trigger: grid, start: "top 78%" },
          }
        );
        return;
      }

      // ── Desktop: Standard GPU-accelerated stagger reveal ─────────────
      const cards = gsap.utils.toArray<HTMLElement>(".bg-card");
      gsap.set(cards, { autoAlpha: 0 });

      const revealBento = () => {
        gsap.fromTo(
          cards,
          { autoAlpha: 0, y: 30, scale: 0.95 },
          {
            autoAlpha: 1, 
            y: 0, 
            scale: 1,
            duration: 0.8, 
            ease: "back.out(1.2)",
            stagger: { each: 0.05, from: "center" },
            overwrite: "auto"
          }
        );
      };

      ScrollTrigger.create({
        trigger: grid,
        start: "top 80%",
        once: true,
        onEnter: revealBento,
        invalidateOnRefresh: true,
      });
    },
    { scope: sectionRef, dependencies: [reduceMotion], revertOnUpdate: true }
  );

  const accent = "#FF5A1F";
  const card = "#1A1A1A";
  const border = "1px solid rgba(255,90,31,0.12)";
  const statGrad = {
    fontFamily: '"Hanson Bold", serif',
    background: "linear-gradient(120deg, #FFF5F0, #FF5A1F)",
    WebkitBackgroundClip: "text" as const,
    WebkitTextFillColor: "transparent" as const,
  };

  return (
    <section
      ref={sectionRef}
      className="relative bg-black py-16 sm:py-24 px-4 sm:px-6 md:px-8 lg:px-12"
    >
      <div className="bg-noise absolute inset-0 opacity-[0.1] pointer-events-none" />

      <div className="relative z-10 max-w-site mx-auto w-full">
        {/* Heading */}
        <div className="bg-heading mb-8 sm:mb-10">
          <p className="text-[10px] tracking-[0.22em] uppercase font-semibold mb-3" style={{ color: accent }}>
            {data.label}
          </p>
          <h2
            className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl leading-[0.88]"
            style={{ fontFamily: '"Hanson Bold", serif', color: "#FFF5F0" }}
          >
            {data.headingWords.map((word, i) => (
              <span key={i} className="bg-heading-word block" style={{ opacity: 0 }}>
                {word}
              </span>
            ))}
          </h2>
        </div>

        {/*
          Grid:
          - Mobile: explicit 2-col placement (col-start/row-start classes)
          - Desktop (sm+): bento-flip-grid CSS takes over
            Initial = uniform 4×3 grid; Final = bento via .bento-final class
            Flip.to() morphs between the two states on scroll
        */}
        <div
          ref={gridRef}
          className="bento-flip-grid bento-final grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5"
        >
          {/* ── AI-Powered stat ── mobile col1 row1 */}
          <div
            className="bg-card bfc-stat1 rounded-2xl flex flex-col justify-between p-4 sm:p-5
                        h-28 col-start-1 row-start-1"
            style={{ background: card, border, opacity: 0 }}
          >
            <span className="text-[10px] tracking-widest uppercase font-semibold" style={{ color: "rgba(255,90,31,0.5)" }}>
              {data.approachTag}
            </span>
            <div>
              <p className="text-lg sm:text-xl font-bold leading-tight mb-1" style={statGrad}>{data.approachTitle}</p>
              <p className="text-[10px]" style={{ color: "rgba(255,245,240,0.45)" }}>{data.approachSubtitle}</p>
            </div>
          </div>

          {/* ── Global stat ── mobile col2 row1 */}
          <div
            className="bg-card bfc-stat3 rounded-2xl flex flex-col justify-between p-4 sm:p-5
                        h-28 col-start-2 row-start-1"
            style={{ background: card, border, opacity: 0 }}
          >
            <span className="text-[10px] tracking-widest uppercase font-semibold" style={{ color: "rgba(255,90,31,0.5)" }}>
              {data.reachTag}
            </span>
            <div>
              <p className="text-lg sm:text-xl font-bold leading-tight mb-1" style={statGrad}>{data.reachTitle}</p>
              <p className="text-[10px]" style={{ color: "rgba(255,245,240,0.45)" }}>{data.reachSubtitle}</p>
            </div>
          </div>

          {CARD_SLOTS.map((slot, idx) => {
            const card = data.showcaseCards[idx] ?? DEFAULT_SECTIONS["home.bento"].showcaseCards[idx];
            if (!card) return null;
            const CardIcon = ICON_MAP[card.iconName] ?? RiMegaphoneLine;
            const tint = card.accentColor || accent;
            return (
              <div
                key={`${slot.cls}-${idx}`}
                className={`bg-card ${slot.cls} rounded-2xl overflow-hidden relative ${slot.mobileClass}`}
                style={{ opacity: 0 }}
              >
                <Image
                  src={card.image}
                  alt={card.title}
                  fill
                  className="object-cover"
                  sizes={slot.sizes}
                  priority={slot.priority}
                />
                <div className={`absolute inset-0 bg-gradient-to-t ${slot.overlay}`} />
                <Link
                  href={card.href}
                  aria-label={card.title}
                  className="absolute inset-0 z-10"
                />
                <div className="absolute bottom-0 left-0 right-0 z-20 pointer-events-none p-4 sm:p-5">
                  <div
                    className={`${slot.iconBoxClass} flex items-center justify-center`}
                    style={{ background: "rgba(255,90,31,0.2)" }}
                  >
                    <CardIcon size={slot.iconSize} style={{ color: tint }} />
                  </div>
                  <p
                    className={slot.titleClass}
                    style={{ fontFamily: '"Hanson Bold", serif', color: "#FFF5F0" }}
                  >
                    {card.title}
                  </p>
                  <p className={slot.subClass} style={{ color: "rgba(255,245,240,0.55)" }}>
                    {card.subtitle}
                  </p>
                </div>
              </div>
            );
          })}

          {/* ── Always On stat ── mobile full-width row5 */}
          <div
            className="bg-card bfc-stat247 rounded-2xl flex items-center justify-between px-5
                        sm:flex-col sm:items-start sm:justify-between sm:p-5
                        h-16 col-start-1 col-end-3 row-start-5"
            style={{ background: card, border, opacity: 0 }}
          >
            <div className="sm:hidden w-1 h-6 rounded-full" style={{ background: accent }} />
            <p className="text-base sm:text-lg font-bold leading-tight" style={statGrad}>{data.alwaysOnTitle}</p>
            <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: "rgba(255,245,240,0.55)" }}>
              {data.alwaysOnSubtitle}
            </p>
          </div>

          {/* ── Tagline CTA ── mobile full-width row6 */}
          <div
            className="bg-card bfc-tag rounded-2xl flex items-center justify-between px-5 sm:px-8
                        h-14 col-start-1 col-end-3 row-start-6"
            style={{
              background: "linear-gradient(120deg, #0E0E0E 0%, #1a0800 60%, #2d0e00 100%)",
              border: "1px solid rgba(255,90,31,0.18)",
              opacity: 0,
            }}
          >
            <p className="text-sm sm:text-base font-semibold"
              style={{ fontFamily: '"Hanson Bold", serif', color: "#FFF5F0" }}>
              {data.ctaHeadline}
            </p>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-xs font-semibold hover:gap-2.5 transition-all duration-200 whitespace-nowrap"
              style={{ color: accent }}
            >
              {data.ctaLabel}
              <RiArrowRightLine size={13} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
