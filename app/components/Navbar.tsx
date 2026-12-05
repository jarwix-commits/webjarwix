"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import gsap from "gsap";
import {
  RiArrowDownSLine,
  RiArrowRightLine,
  RiMenuLine,
  RiCloseLine,
  RiPauseCircleLine,
  RiPlayCircleLine,
} from "@remixicon/react";
import Link from "next/link";
import MultiStepAuditForm from "./MultiStepAuditForm";
import {
  ANNOUNCEMENT_DISMISS_KEY,
  revealMotionElements,
  useMotionPreference,
  useSiteAnnouncement,
} from "./MotionProvider";
import { DEFAULT_SECTIONS } from "@/lib/cms-defaults";
import type { SiteSectionMap } from "@/lib/cms-schemas";

const dismissListeners = new Set<() => void>();

function readDismissedSignature(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(ANNOUNCEMENT_DISMISS_KEY);
  } catch {
    return null;
  }
}

function subscribeDismissed(cb: () => void): () => void {
  dismissListeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === ANNOUNCEMENT_DISMISS_KEY || e.key === null) cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    dismissListeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export default function Navbar({
  data = DEFAULT_SECTIONS["site.nav"],
}: {
  data?: SiteSectionMap["site.nav"];
}) {
  const navRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);

  useEffect(() => {
    if (!openDropdown) return;
    const onPointerDown = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenDropdown(null);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [openDropdown]);
  const { reduceMotion, toggleReduceMotion } = useMotionPreference();
  const announcement = useSiteAnnouncement();
  const dismissedSignature = useSyncExternalStore(
    subscribeDismissed,
    readDismissedSignature,
    () => null
  );

  const announcementSignature = announcement
    ? `${announcement.badge ?? ""}|${announcement.text}|${announcement.linkHref ?? ""}`
    : null;
  const showAnnouncement = Boolean(
    announcement && announcementSignature && dismissedSignature !== announcementSignature
  );

  const dismissAnnouncement = () => {
    if (!announcementSignature) return;
    try {
      window.localStorage.setItem(ANNOUNCEMENT_DISMISS_KEY, announcementSignature);
    } catch {
      // Ignore storage access errors
    }
    for (const listener of dismissListeners) listener();
  };

  useEffect(() => {
    gsap.fromTo(
      navRef.current,
      { y: -60, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.8, ease: "power3.out", delay: 0.2 }
    );

    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handleOpenAudit = () => setIsAuditModalOpen(true);
    window.addEventListener("open-audit-modal", handleOpenAudit);
    return () => window.removeEventListener("open-audit-modal", handleOpenAudit);
  }, []);

  useEffect(() => {
    const menu = mobileMenuRef.current;
    if (!menu) return;
    if (menuOpen) {
      if (reduceMotion) {
        revealMotionElements(menu, ".mobile-link");
        gsap.set(menu, { opacity: 1, y: 0 });
        return;
      }
      gsap.fromTo(
        menu,
        { opacity: 0, y: -10 },
        { opacity: 1, y: 0, duration: 0.3, ease: "power3.out" }
      );
      gsap.fromTo(
        menu.querySelectorAll(".mobile-link"),
        { y: 16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.35, stagger: 0.06, ease: "power3.out", delay: 0.05 }
      );
    } else {
      if (reduceMotion) {
        gsap.set(menu, { opacity: 0, y: 0 });
        return;
      }
      gsap.to(menu, { opacity: 0, y: -6, duration: 0.2, ease: "power2.in" });
    }
  }, [menuOpen, reduceMotion]);

  const handleLinkClick = () => setMenuOpen(false);

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 flex flex-col items-center gap-2 pt-3 px-4 pointer-events-none">
        {showAnnouncement && announcement && (
          <div
            className="pointer-events-auto flex items-center justify-center gap-2.5 rounded-full px-4 py-1.5 text-[11px] max-w-2xl"
            style={{
              background:
                announcement.tone === "success"
                  ? "rgba(16,42,24,0.92)"
                  : announcement.tone === "dark"
                    ? "rgba(20,20,20,0.94)"
                    : "rgba(38,14,6,0.94)",
              border:
                announcement.tone === "success"
                  ? "1px solid rgba(34,197,94,0.35)"
                  : "1px solid rgba(255,90,31,0.35)",
              backdropFilter: "blur(14px)",
              color: "#FFF5F0",
            }}
          >
            {announcement.badge && (
              <span
                className="shrink-0 rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-widest"
                style={{
                  background:
                    announcement.tone === "success"
                      ? "rgba(34,197,94,0.18)"
                      : "rgba(255,90,31,0.22)",
                  color: announcement.tone === "success" ? "#4ADE80" : "#FF5A1F",
                }}
              >
                {announcement.badge}
              </span>
            )}
            <span className="truncate" style={{ color: "rgba(255,245,240,0.86)" }}>
              {announcement.text}
            </span>
            {announcement.linkHref &&
              announcement.linkLabel &&
              (announcement.linkHref === "#audit" ? (
                <button
                  type="button"
                  onClick={() => setIsAuditModalOpen(true)}
                  className="shrink-0 font-semibold underline underline-offset-2 cursor-pointer"
                  style={{
                    color: announcement.tone === "success" ? "#4ADE80" : "#FF5A1F",
                  }}
                >
                  {announcement.linkLabel}
                </button>
              ) : announcement.linkHref.startsWith("http") ? (
                <a
                  href={announcement.linkHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 font-semibold underline underline-offset-2"
                  style={{
                    color: announcement.tone === "success" ? "#4ADE80" : "#FF5A1F",
                  }}
                >
                  {announcement.linkLabel}
                </a>
              ) : (
                <Link
                  href={announcement.linkHref}
                  className="shrink-0 font-semibold underline underline-offset-2"
                  style={{
                    color: announcement.tone === "success" ? "#4ADE80" : "#FF5A1F",
                  }}
                >
                  {announcement.linkLabel}
                </Link>
              ))}
            {announcement.dismissible && (
              <button
                type="button"
                aria-label="Dismiss announcement"
                onClick={dismissAnnouncement}
                className="shrink-0 opacity-60 hover:opacity-100 cursor-pointer ml-0.5"
              >
                <RiCloseLine size={14} />
              </button>
            )}
          </div>
        )}
        <div
          ref={navRef}
          className="pointer-events-auto flex items-center gap-4 rounded-full px-4 py-2 transition-all duration-300 w-full max-w-xl sm:w-auto sm:max-w-none"
          style={{
            background: scrolled ? "rgba(14,14,14,0.92)" : "rgba(14,14,14,0.75)",
            backdropFilter: "blur(16px)",
            border: "1px solid rgba(255,90,31,0.12)",
            boxShadow: scrolled ? "0 4px 32px rgba(0,0,0,0.4)" : "none",
          }}
        >
          {/* Logo */}
          <Link href="/" className="flex items-center shrink-0">
            <img src={data.logoImage} alt={data.brandName} className="h-5 w-auto" />
          </Link>

          <div className="hidden sm:block w-px h-4 bg-white/10" />

          {/* Desktop Links */}
          <nav className="hidden sm:flex items-center gap-5">
            {data.links.map((link) => {
              const children = link.children ?? [];
              const hasChildren = children.length > 0;
              if (!hasChildren) {
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="text-xs font-medium transition-colors duration-200"
                    style={{ color: "rgba(255,245,240,0.6)" }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = "#FFF5F0")}
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.color = "rgba(255,245,240,0.6)")
                    }
                  >
                    {link.label}
                  </Link>
                );
              }

              const isOpen = openDropdown === link.href;
              return (
                <div
                  key={link.href}
                  className="relative flex items-center gap-0.5"
                  onMouseEnter={() => setOpenDropdown(link.href)}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <Link
                    href={link.href}
                    onClick={() => setOpenDropdown(null)}
                    className="text-xs font-medium transition-colors duration-200"
                    style={{
                      color: isOpen ? "#FFF5F0" : "rgba(255,245,240,0.6)",
                    }}
                  >
                    {link.label}
                  </Link>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-label={`${link.label} submenu`}
                    onClick={() =>
                      setOpenDropdown((prev) => (prev === link.href ? null : link.href))
                    }
                    className="inline-flex items-center justify-center rounded p-0.5 transition-transform duration-200 cursor-pointer"
                    style={{
                      color: isOpen ? "#FF5A1F" : "rgba(255,245,240,0.5)",
                      transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                    }}
                  >
                    <RiArrowDownSLine size={13} />
                  </button>

                  {isOpen && (
                    <div className="absolute left-0 top-full pt-2.5 z-50">
                      <div
                        role="menu"
                        aria-label={`${link.label} links`}
                        className="min-w-[190px] rounded-xl p-1.5 shadow-2xl"
                        style={{
                          background: "rgba(14,14,14,0.97)",
                          backdropFilter: "blur(20px)",
                          border: "1px solid rgba(255,90,31,0.18)",
                        }}
                      >
                        {children.map((child) => (
                          <Link
                            key={child.href}
                            href={child.href}
                            role="menuitem"
                            onClick={() => setOpenDropdown(null)}
                            className="flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-150 hover:bg-white/[0.06] hover:text-[#FFF5F0]"
                            style={{ color: "rgba(255,245,240,0.72)" }}
                          >
                            <span>{child.label}</span>
                            <RiArrowRightLine size={11} style={{ opacity: 0.4 }} />
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Reduce Motion toggle — desktop */}
          <button
            type="button"
            onClick={toggleReduceMotion}
            aria-pressed={reduceMotion}
            aria-label={reduceMotion ? "Enable animations" : "Reduce motion"}
            title={reduceMotion ? "Enable animations" : "Reduce motion"}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium transition-colors duration-200 cursor-pointer"
            style={{
              background: reduceMotion ? "rgba(255,90,31,0.16)" : "rgba(255,245,240,0.06)",
              border: reduceMotion
                ? "1px solid rgba(255,90,31,0.4)"
                : "1px solid rgba(255,245,240,0.1)",
              color: reduceMotion ? "#FF5A1F" : "rgba(255,245,240,0.65)",
            }}
          >
            {reduceMotion ? <RiPlayCircleLine size={13} /> : <RiPauseCircleLine size={13} />}
            <span className="hidden md:inline">
              {reduceMotion ? "Motion Off" : data.motionToggleLabel}
            </span>
          </button>

          {/* CTA — desktop */}
          <button
            onClick={() => setIsAuditModalOpen(true)}
            className="hidden sm:inline-flex group items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-all duration-300 hover:gap-2.5 ml-1 cursor-pointer"
            style={{
              background: "linear-gradient(120deg, #0E0E0E, #FF5A1F)",
              color: "#FFF5F0",
              }}
          >
            {data.ctaLabel}
            <RiArrowRightLine size={12} />
          </button>

          {/* Mobile: CTA + hamburger */}
          <div className="flex sm:hidden items-center gap-2 ml-auto">
            <button
              onClick={() => setIsAuditModalOpen(true)}
              className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold cursor-pointer"
              style={{
                background: "linear-gradient(120deg, #0E0E0E, #FF5A1F)",
                color: "#FFF5F0",
                }}
            >
              {data.ctaLabel}
              <RiArrowRightLine size={12} />
            </button>

            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="flex items-center justify-center rounded-full px-3 py-1.5 cursor-pointer transition-colors duration-200"
              style={{
                background: "rgba(255,245,240,0.07)",
                border: "1px solid rgba(255,245,240,0.1)",
                color: "#FFF5F0",
              }}
              aria-label="Toggle menu"
            >
              {menuOpen
                ? <RiCloseLine size={14} />
                : <RiMenuLine size={14} />
              }
            </button>
          </div>
        </div>
      </header>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div
          ref={mobileMenuRef}
          className="fixed top-[72px] left-4 right-4 z-40 rounded-2xl p-5 sm:hidden"
          style={{
            background: "rgba(14,14,14,0.97)",
            backdropFilter: "blur(20px)",
            border: "1px solid rgba(255,90,31,0.15)",
            opacity: 0,
          }}
        >
          <nav className="flex flex-col gap-1">
            {data.links.map((link) => (
              <div key={link.href}>
                <Link
                  href={link.href}
                  onClick={handleLinkClick}
                  className="mobile-link flex items-center justify-between px-3 py-3 rounded-xl text-sm font-medium transition-colors duration-200"
                  style={{ color: "rgba(255,245,240,0.7)" }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "rgba(255,90,31,0.08)";
                    e.currentTarget.style.color = "#FFF5F0";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.color = "rgba(255,245,240,0.7)";
                  }}
                >
                  {link.label}
                  <RiArrowRightLine size={14} style={{ opacity: 0.4 }} />
                </Link>
                {link.children && link.children.length > 0 && (
                  <div
                    className="ml-3 pl-3 mb-1 flex flex-col gap-0.5"
                    style={{ borderLeft: "1px solid rgba(255,245,240,0.08)" }}
                  >
                    {link.children.map((child) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        onClick={handleLinkClick}
                        className="mobile-link flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors duration-200 hover:bg-white/[0.04]"
                        style={{ color: "rgba(255,245,240,0.58)" }}
                      >
                        {child.label}
                        <RiArrowRightLine size={12} style={{ opacity: 0.35 }} />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>

          <div
            className="mt-4 pt-4 flex items-center justify-between gap-3"
            style={{ borderTop: "1px solid rgba(255,245,240,0.06)" }}
          >
            <a
              href={`mailto:${data.contactEmail}`}
              className="mobile-link text-xs"
              style={{ color: "rgba(255,245,240,0.35)" }}
            >
              {data.contactEmail}
            </a>

            <button
              type="button"
              onClick={toggleReduceMotion}
              aria-pressed={reduceMotion}
              className="mobile-link inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium cursor-pointer transition-colors duration-200"
              style={{
                background: reduceMotion ? "rgba(255,90,31,0.16)" : "rgba(255,245,240,0.06)",
                border: reduceMotion
                  ? "1px solid rgba(255,90,31,0.4)"
                  : "1px solid rgba(255,245,240,0.1)",
                color: reduceMotion ? "#FF5A1F" : "rgba(255,245,240,0.7)",
              }}
            >
              {reduceMotion ? <RiPlayCircleLine size={13} /> : <RiPauseCircleLine size={13} />}
              {reduceMotion ? "Motion Off" : data.motionToggleLabel}
            </button>
          </div>
        </div>
      )}

      {/* Free Audit Modal */}
      {isAuditModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4" style={{ background: "rgba(0,0,0,0.8)", backdropFilter: "blur(8px)" }}>
          <div className="relative w-full max-w-lg bg-[#0A0A0A] border border-[rgba(255,90,31,0.2)] rounded-3xl p-8 shadow-2xl overflow-hidden">
            <button
              onClick={() => setIsAuditModalOpen(false)}
              className="absolute top-4 right-4 p-2 text-white/50 hover:text-[#FF5A1F] transition-colors cursor-pointer z-10"
            >
              <RiCloseLine size={24} />
            </button>

            <MultiStepAuditForm isModal={true} onClose={() => setIsAuditModalOpen(false)} />
          </div>
        </div>
      )}
    </>
  );
}
