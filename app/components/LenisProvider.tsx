"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotionPreference } from "./MotionProvider";

gsap.registerPlugin(ScrollTrigger);

export default function LenisProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { reduceMotion } = useMotionPreference();

  useEffect(() => {
    if (reduceMotion) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Let all ScrollTriggers (including pinned ones) recalculate after Lenis init
    const refreshId = setTimeout(() => ScrollTrigger.refresh(), 100);

    return () => {
      clearTimeout(refreshId);
      lenis.destroy();
      gsap.ticker.remove(tick);
    };
  }, [reduceMotion]);

  return <>{children}</>;
}
