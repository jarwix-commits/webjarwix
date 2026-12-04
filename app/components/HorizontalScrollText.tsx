"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { DEFAULT_SECTIONS } from "@/lib/cms-defaults";
import type { SiteSectionMap } from "@/lib/cms-schemas";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

export default function HorizontalScrollText({
  data = DEFAULT_SECTIONS["home.statement"],
}: {
  data?: SiteSectionMap["home.statement"];
}) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);
  const accentKey = data.accentWords.join("|");

  useGSAP(
    () => {
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (prefersReduced) return;

      const text = textRef.current;
      const wrapper = wrapperRef.current;
      if (!text || !wrapper) return;

      const accentWords = new Set(data.accentWords);
      const split = new SplitText(text, { type: "chars,words" });

      // Color accent words
      split.words.forEach((word) => {
        const el = word as HTMLElement;
        if (accentWords.has(el.textContent?.trim() ?? "")) {
          el.style.color = "#FF5A1F";
        }
      });

      // Main horizontal scroll
      const scrollTween = gsap.to(text, {
        xPercent: -100,
        ease: "none",
        scrollTrigger: {
          trigger: wrapper,
          pin: true,
          end: "+=3000px",
          scrub: 1,
        },
      });

      // Each char tumbles in
      split.chars.forEach((char) => {
        gsap.from(char as HTMLElement, {
          yPercent: gsap.utils.random(-200, 200),
          rotation: gsap.utils.random(-22, 22),
          ease: "back.out(1.2)",
          scrollTrigger: {
            trigger: char as HTMLElement,
            containerAnimation: scrollTween,
            start: "left 100%",
            end: "left 30%",
            scrub: 1,
          },
        });
      });

      return () => split.revert();
    },
    { scope: wrapperRef, dependencies: [data.text, accentKey], revertOnUpdate: true }
  );

  return (
    <div
      ref={wrapperRef}
      className="relative"
      style={{ background: "#080808", height: "100vh" }}
    >
      {/* Edge fade masks */}
      <div
        className="absolute inset-y-0 left-0 w-28 z-10 pointer-events-none"
        style={{ background: "linear-gradient(to right, #080808, transparent)" }}
      />
      <div
        className="absolute inset-y-0 right-0 w-28 z-10 pointer-events-none"
        style={{ background: "linear-gradient(to left, #080808, transparent)" }}
      />

      {/* Scrolling text */}
      <div className="absolute inset-0 flex items-center overflow-hidden">
        <p
          ref={textRef}
          className="whitespace-nowrap select-none"
          style={{
            fontFamily: '"Hanson Bold", serif',
            fontSize: "clamp(3.5rem, 9vw, 11rem)",
            lineHeight: 1,
            color: "#FFF5F0",
            paddingLeft: "100vw",
            paddingRight: "20vw",
          }}
        >
          {data.text}
        </p>
      </div>
    </div>
  );
}
