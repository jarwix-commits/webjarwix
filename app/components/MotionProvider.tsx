"use client";

import React, { createContext, useContext, useEffect, useSyncExternalStore } from "react";
import { MotionConfig } from "framer-motion";
import gsap from "gsap";
import type { SiteSectionMap } from "@/lib/cms-schemas";

export const MOTION_STORAGE_KEY = "jarwix-reduce-motion";
export const ANNOUNCEMENT_DISMISS_KEY = "jarwix-dismissed-announcement";

type StoredPreference = "reduce" | "full" | null;

interface MotionContextValue {
  reduceMotion: boolean;
  toggleReduceMotion: () => void;
  setReduceMotion: (value: boolean) => void;
}

const listeners = new Set<() => void>();

function emitMotionChange() {
  for (const listener of listeners) listener();
}

/** Reads persisted visitor motion choice ("reduce" | "full") if present. */
export function readStoredMotionPreference(): StoredPreference {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(MOTION_STORAGE_KEY);
    if (raw === "reduce" || raw === "full") return raw;
  } catch {
    // Ignore storage access restrictions
  }
  return null;
}

function getMotionSnapshot(): boolean {
  const stored = readStoredMotionPreference();
  if (stored === "reduce") return true;
  if (stored === "full") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getMotionServerSnapshot(): boolean {
  return false;
}

function subscribeMotion(callback: () => void): () => void {
  listeners.add(callback);
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  const onStorage = (e: StorageEvent) => {
    if (e.key === MOTION_STORAGE_KEY || e.key === null) callback();
  };
  mq.addEventListener("change", callback);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(callback);
    mq.removeEventListener("change", callback);
    window.removeEventListener("storage", onStorage);
  };
}

const MotionContext = createContext<MotionContextValue>({
  reduceMotion: false,
  toggleReduceMotion: () => {},
  setReduceMotion: () => {},
});

const SiteAnnouncementContext = createContext<SiteSectionMap["site.announcement"] | null>(
  null
);

/** Reveals GSAP targets cleanly when reduced motion is active. */
export function revealMotionElements(scope: HTMLElement | null, selector: string) {
  if (!scope) return;
  const targets = scope.querySelectorAll(selector);
  if (targets.length === 0) return;
  gsap.set(targets, {
    opacity: 1,
    autoAlpha: 1,
    x: 0,
    y: 0,
    scale: 1,
    rotate: 0,
    rotateZ: 0,
    clearProps: "transform",
  });
}

/** Global animation preference provider syncing localStorage, html[data-reduce-motion], and Framer Motion. */
export function MotionProvider({
  children,
  announcement = null,
}: {
  children: React.ReactNode;
  announcement?: SiteSectionMap["site.announcement"] | null;
}) {
  const reduceMotion = useSyncExternalStore(
    subscribeMotion,
    getMotionSnapshot,
    getMotionServerSnapshot
  );

  useEffect(() => {
    document.documentElement.dataset.reduceMotion = reduceMotion ? "true" : "false";
  }, [reduceMotion]);

  const setReduceMotion = (value: boolean) => {
    const next: StoredPreference = value ? "reduce" : "full";
    try {
      window.localStorage.setItem(MOTION_STORAGE_KEY, next);
    } catch {
      // Ignore storage access restrictions
    }
    emitMotionChange();
  };

  const toggleReduceMotion = () => {
    setReduceMotion(!reduceMotion);
  };

  return (
    <SiteAnnouncementContext.Provider value={announcement}>
      <MotionContext.Provider
        value={{ reduceMotion, toggleReduceMotion, setReduceMotion }}
      >
        <MotionConfig reducedMotion={reduceMotion ? "always" : "never"}>
          {children}
        </MotionConfig>
      </MotionContext.Provider>
    </SiteAnnouncementContext.Provider>
  );
}

/** Hook returning current reduced-motion state and toggle callbacks. */
export function useMotionPreference() {
  return useContext(MotionContext);
}

/** Hook returning the currently active global announcement banner config, if any. */
export function useSiteAnnouncement() {
  return useContext(SiteAnnouncementContext);
}
