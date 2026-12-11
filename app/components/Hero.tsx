"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { RiArrowRightLine } from "@remixicon/react";
import Link from "next/link";
import { DEFAULT_SECTIONS } from "@/lib/cms-defaults";
import type { SiteSectionMap } from "@/lib/cms-schemas";
import { useMotionPreference } from "./MotionProvider";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function Hero({
  data = DEFAULT_SECTIONS["home.hero"],
}: {
  data?: SiteSectionMap["home.hero"];
}) {
  const chars = data.brandName.split("");
  const normalizedH1 = (data.h1 ?? data.brandName).trim();
  const hasSeparateH1 =
    normalizedH1.length > 0 &&
    normalizedH1.toLowerCase() !== data.brandName.trim().toLowerCase();
  const BrandTag = hasSeparateH1 ? "p" : "h1";
  const sectionRef = useRef<HTMLElement>(null);
  const charsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const taglineRef = useRef<HTMLParagraphElement>(null);
  const h1Ref = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const asteriskRef = useRef<HTMLSpanElement>(null);
  const { reduceMotion } = useMotionPreference();

  useGSAP(
    () => {
      if (reduceMotion) {
        gsap.set(
          [
            ...charsRef.current,
            asteriskRef.current,
            taglineRef.current,
            h1Ref.current,
            descRef.current,
            ctaRef.current,
          ].filter(Boolean),
          { opacity: 1, y: 0, scale: 1 }
        );
        return;
      }

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.fromTo(
        charsRef.current,
        { y: 80, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.9, stagger: 0.06 },
        0.3
      )
        .fromTo(
          asteriskRef.current,
          { scale: 0, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(2)" },
          0.9
        )
        .fromTo(
          taglineRef.current,
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7 },
          "-=0.3"
        );

      if (h1Ref.current) {
        tl.fromTo(
          h1Ref.current,
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7 },
          "-=0.45"
        );
      }

      tl.fromTo(
        descRef.current,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7 },
        "-=0.5"
      )
        .fromTo(
          ctaRef.current,
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7 },
          "-=0.5"
        );
    },
    { scope: sectionRef, dependencies: [reduceMotion, hasSeparateH1], revertOnUpdate: true }
  );

  return (
    <section ref={sectionRef} className="h-screen p-3 md:p-4">
      <div className="relative w-full h-full rounded-2xl md:rounded-[2rem] overflow-hidden">
        {/* Background Video */}
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        >
          <source
            src={data.videoUrl}
            type="video/mp4"
          />
        </video>

        {/* Noise Overlay */}
        <div className="noise-overlay absolute inset-0 opacity-[0.65] mix-blend-overlay pointer-events-none" />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/37" />

        {/* Hero Content — Bottom Aligned */}
        <div className="absolute bottom-0 left-0 right-0 z-10 p-5 sm:p-7 md:p-10 lg:p-12">
          <div className="max-w-site mx-auto w-full grid grid-cols-12 gap-4 items-end">
            {/* Left: Giant Heading */}
            <div className="col-span-12 lg:col-span-8">
              <BrandTag
                className="flex items-end uppercase leading-[0.85] tracking-[-0.05em]"
                style={{
                  fontFamily: '"Hanson Bold", serif',
                  fontSize: "clamp(3rem, 11.5vw, 165px)",
                  color: "#FFF5F0",
                }}
              >
                {chars.map((char, i) => (
                  <span
                    key={i}
                    ref={(el) => { charsRef.current[i] = el; }}
                    className="inline-block"
                    style={{ opacity: 0 }}
                  >
                    {char}
                  </span>
                ))}
                <span
                  ref={asteriskRef}
                  className="inline-block self-start ml-[0.1em] leading-none"
                  style={{
                    color: "#FF5A1F",
                    opacity: 0,
                    fontSize: "0.28em",
                    marginTop: "0.2em",
                  }}
                >
                  *
                </span>
              </BrandTag>
            </div>

            {/* Right: Tagline + Optional Custom H1 + Description + CTA */}
            <div className="col-span-12 lg:col-span-4 pb-1 lg:pb-2 space-y-4 relative z-20">
              <p
                ref={taglineRef}
                className="uppercase tracking-[0.18em] text-[10px] sm:text-xs font-semibold"
                style={{ color: "#FF5A1F", opacity: 0 }}
              >
                {data.tagline}
              </p>

              {hasSeparateH1 && (
                <h1
                  ref={h1Ref}
                  className="text-lg sm:text-xl md:text-2xl leading-[1.1] uppercase"
                  style={{
                    fontFamily: '"Hanson Bold", serif',
                    color: "#FFF5F0",
                    opacity: 0,
                  }}
                >
                  {normalizedH1}
                </h1>
              )}

              <p
                ref={descRef}
                className="text-xs sm:text-sm leading-[1.6]"
                style={{ color: "rgba(255,245,240,0.75)", opacity: 0 }}
              >
                {data.description}
              </p>

              <div ref={ctaRef} className="hero-cta" style={{ opacity: 0 }}>
                <Link
                  href="#"
                  onClick={(e) => { e.preventDefault(); window.dispatchEvent(new Event("open-audit-modal")); }}
                  className="group inline-flex items-center gap-3 rounded-full pl-6 pr-1.5 py-1.5 font-semibold text-sm transition-all duration-300 hover:gap-4"
                  style={{
                    background: "linear-gradient(120deg, #0E0E0E, #FF5A1F)",
                    color: "#FFF5F0",
                    }}
                >
                  <span className="text-sm font-semibold tracking-widest uppercase">
                    {data.ctaLabel}
                  </span>
                  <span
                    className="flex items-center justify-center w-8 h-8 rounded-full transition-transform duration-300 group-hover:scale-110"
                    style={{ background: "rgba(0,0,0,0.15)" }}
                  >
                    <RiArrowRightLine size={15} style={{ color: "#FFF5F0" }} />
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 hidden lg:flex flex-col items-center gap-2 z-10">
          <div
            className="w-px h-12 origin-top"
            style={{
              background:
                "linear-gradient(to bottom, rgba(255,90,31,0.6), transparent)",
            }}
          />
        </div>
      </div>
    </section>
  );
}
