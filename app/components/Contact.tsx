"use client";

import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  RiArrowRightLine,
  RiMailLine,
  RiMapPinLine,
  RiInstagramLine,
  RiLinkedinBoxLine,
  RiTwitterXLine,
  RiYoutubeLine,
  RiFacebookLine,
  type RemixiconComponentType,
} from "@remixicon/react";
import { DEFAULT_SECTIONS } from "@/lib/cms-defaults";
import type { SiteSectionMap } from "@/lib/cms-schemas";
import { revealMotionElements, useMotionPreference } from "./MotionProvider";
import HCaptchaWidget from "./HCaptchaWidget";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const SOCIAL_ICON_MAP: Record<string, RemixiconComponentType> = {
  Instagram: RiInstagramLine,
  LinkedIn: RiLinkedinBoxLine,
  X: RiTwitterXLine,
  "X (Twitter)": RiTwitterXLine,
  YouTube: RiYoutubeLine,
  Facebook: RiFacebookLine,
};

export default function Contact({
  data = DEFAULT_SECTIONS["home.contact"],
  headingAs = "h2",
}: {
  data?: SiteSectionMap["home.contact"];
  headingAs?: "h1" | "h2";
}) {
  const HeadingTag = headingAs;
  const sectionRef = useRef<HTMLElement>(null);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaResetKey, setCaptchaResetKey] = useState(0);
  const { reduceMotion } = useMotionPreference();

  useGSAP(
    () => {
      if (reduceMotion) {
        revealMotionElements(
          sectionRef.current,
          ".contact-label, .contact-heading span, .contact-info-item, .contact-field"
        );
        return;
      }

      gsap.fromTo(
        ".contact-label",
        { y: 20, opacity: 0 },
        {
          y: 0, opacity: 1, duration: 0.7, ease: "power3.out",
          scrollTrigger: { trigger: ".contact-label", start: "top 85%" },
        }
      );

      gsap.fromTo(
        ".contact-heading span",
        { y: 40, opacity: 0 },
        {
          y: 0, opacity: 1, duration: 0.8, ease: "power3.out", stagger: 0.08,
          scrollTrigger: { trigger: ".contact-heading", start: "top 85%" },
        }
      );

      gsap.fromTo(
        ".contact-info-item",
        { x: -20, opacity: 0 },
        {
          x: 0, opacity: 1, duration: 0.6, ease: "power3.out", stagger: 0.1,
          scrollTrigger: { trigger: ".contact-info", start: "top 82%" },
        }
      );

      gsap.fromTo(
        ".contact-field",
        { y: 20, opacity: 0 },
        {
          y: 0, opacity: 1, duration: 0.6, ease: "power3.out", stagger: 0.08,
          scrollTrigger: { trigger: ".contact-form", start: "top 82%" },
        }
      );
    },
    { scope: sectionRef, dependencies: [reduceMotion], revertOnUpdate: true }
  );

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (process.env.NEXT_PUBLIC_HCAPTCHA_SITE_KEY && !captchaToken) {
      setError("Please complete the security check before sending.");
      return;
    }

    setLoading(true);

    const form = e.currentTarget;
    const data = {
      name: (form.elements.namedItem("name") as HTMLInputElement).value,
      email: (form.elements.namedItem("email") as HTMLInputElement).value,
      phone: (form.elements.namedItem("phone") as HTMLInputElement).value,
      subject: (form.elements.namedItem("subject") as HTMLInputElement).value,
      message: (form.elements.namedItem("message") as HTMLTextAreaElement).value,
      captchaToken,
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Submission failed.");
      setSubmitted(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setCaptchaToken(null);
      setCaptchaResetKey((k) => k + 1);
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    background: "#1A1A1A",
    border: "1px solid rgba(255,90,31,0.15)",
    borderRadius: "12px",
    padding: "12px 16px",
    color: "#FFF5F0",
    outline: "none",
    width: "100%",
    fontSize: "14px",
    fontFamily: "'Quicksand', sans-serif",
  };

  const labelStyle = {
    display: "block",
    fontSize: "11px",
    fontWeight: 700,
    letterSpacing: "0.1em",
    textTransform: "uppercase" as const,
    color: "rgba(255,245,240,0.5)",
    marginBottom: "6px",
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="relative bg-black py-20 sm:py-28 md:py-36 px-4 sm:px-6 md:px-8 lg:px-12"
    >
      <div className="bg-noise absolute inset-0 opacity-[0.1] pointer-events-none" />

      <div className="relative z-10 max-w-site mx-auto w-full">
        {/* Header */}
        <div className="mb-12 sm:mb-16">
          <p
            className="contact-label text-[10px] sm:text-xs tracking-[0.22em] uppercase font-semibold mb-4"
            style={{ color: "#FF5A1F", opacity: 0 }}
          >
            {data.label}
          </p>
          <HeadingTag
            className="contact-heading text-4xl md:text-5xl lg:text-5xl xl:text-6xl max-w-3xl leading-[0.9] sm:leading-[0.88]"
            style={{ fontFamily: '"Hanson Bold", serif', color: "#FFF5F0" }}
          >
            {data.headingLines.map((line, i) => (
              <span key={i} className="block" style={{ opacity: 0 }}>
                {line}
              </span>
            ))}
          </HeadingTag>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 md:gap-12">
          {/* Left: Info */}
          <div className="contact-info lg:col-span-2 space-y-6">
            <div
              className="contact-info-item flex items-start gap-4 rounded-xl p-5"
              style={{
                background: "#1A1A1A",
                border: "1px solid rgba(255,90,31,0.08)",
                opacity: 0,
              }}
            >
              <div
                className="flex items-center justify-center w-9 h-9 rounded-lg shrink-0"
                style={{ background: "rgba(255,90,31,0.12)" }}
              >
                <RiMailLine size={16} style={{ color: "#FF5A1F" }} />
              </div>
              <div>
                <p
                  className="text-[10px] tracking-[0.15em] uppercase font-semibold mb-0.5"
                  style={{ color: "rgba(255,245,240,0.4)" }}
                >
                  Email us
                </p>
                <a
                  href={`mailto:${data.email}`}
                  className="text-sm font-medium transition-colors duration-200"
                  style={{ color: "#FFF5F0" }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.color = "#FF5A1F")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.color = "#FFF5F0")
                  }
                >
                  {data.email}
                </a>
              </div>
            </div>

            <div
              className="contact-info-item flex items-start gap-4 rounded-xl p-5"
              style={{
                background: "#1A1A1A",
                border: "1px solid rgba(255,90,31,0.08)",
                opacity: 0,
              }}
            >
              <div
                className="flex items-center justify-center w-9 h-9 rounded-lg shrink-0"
                style={{ background: "rgba(255,90,31,0.12)" }}
              >
                <RiMapPinLine size={16} style={{ color: "#FF5A1F" }} />
              </div>
              <div>
                <p
                  className="text-[10px] tracking-[0.15em] uppercase font-semibold mb-0.5"
                  style={{ color: "rgba(255,245,240,0.4)" }}
                >
                  Location
                </p>
                <p className="text-sm" style={{ color: "#FFF5F0" }}>
                  {data.addressLines.map((line, idx) => (
                    <span key={idx}>
                      {idx > 0 && <br />}
                      {line}
                    </span>
                  ))}
                </p>
              </div>
            </div>

            <div
              className="contact-info-item rounded-xl p-5"
              style={{
                background: "#1A1A1A",
                border: "1px solid rgba(255,90,31,0.08)",
                opacity: 0,
              }}
            >
              <p
                className="text-[10px] tracking-[0.15em] uppercase font-semibold mb-3"
                style={{ color: "rgba(255,245,240,0.4)" }}
              >
                Follow us
              </p>
              <div className="flex flex-wrap gap-2">
                {data.socials.map(({ label, href }) => {
                  const Icon = SOCIAL_ICON_MAP[label] ?? RiArrowRightLine;
                  return (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full transition-all duration-200"
                    style={{
                      background: "rgba(255,245,240,0.05)",
                      border: "1px solid rgba(255,245,240,0.08)",
                      color: "rgba(255,245,240,0.5)",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = "rgba(255,90,31,0.3)";
                      e.currentTarget.style.color = "#FF5A1F";
                      e.currentTarget.style.background = "rgba(255,90,31,0.06)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = "rgba(255,245,240,0.08)";
                      e.currentTarget.style.color = "rgba(255,245,240,0.5)";
                      e.currentTarget.style.background = "rgba(255,245,240,0.05)";
                    }}
                  >
                    <Icon size={13} />
                    {label}
                  </a>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Form */}
          <div className="contact-form lg:col-span-3">
            {submitted ? (
              <div
                className="flex flex-col items-center justify-center h-full min-h-[400px] rounded-2xl p-10 text-center"
                style={{
                  background: "#1A1A1A",
                  border: "1px solid rgba(255,90,31,0.15)",
                }}
              >
                <div
                  className="w-14 h-14 rounded-full flex items-center justify-center mb-5"
                  style={{ background: "rgba(255,90,31,0.12)" }}
                >
                  <RiArrowRightLine size={24} style={{ color: "#FF5A1F" }} />
                </div>
                <h3
                  className="uppercase text-xl mb-3"
                  style={{
                    fontFamily: '"Hanson Bold", serif',
                    color: "#FFF5F0",
                  }}
                >
                  {data.successTitle}
                </h3>
                <p
                  className="text-sm max-w-sm"
                  style={{ color: "rgba(255,245,240,0.5)" }}
                >
                  {data.successBody}
                </p>
                <a
                  href={data.scheduleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 text-sm font-medium"
                  style={{ color: "#FF5A1F" }}
                >
                  Schedule a meeting →
                </a>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="contact-field" style={{ opacity: 0 }}>
                    <label style={labelStyle}>Your Name</label>
                    <input
                      type="text"
                      name="name"
                      required
                      placeholder="John Smith"
                      style={inputStyle}
                      onFocus={(e) => {
                        e.target.style.borderColor = "#FF5A1F";
                        e.target.style.boxShadow =
                          "0 0 0 3px rgba(255,90,31,0.12)";
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor =
                          "rgba(255,90,31,0.15)";
                        e.target.style.boxShadow = "none";
                      }}
                    />
                  </div>
                  <div className="contact-field" style={{ opacity: 0 }}>
                    <label style={labelStyle}>Email Address</label>
                    <input
                      type="email"
                      name="email"
                      required
                      placeholder="john@company.com"
                      style={inputStyle}
                      onFocus={(e) => {
                        e.target.style.borderColor = "#FF5A1F";
                        e.target.style.boxShadow =
                          "0 0 0 3px rgba(255,90,31,0.12)";
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor =
                          "rgba(255,90,31,0.15)";
                        e.target.style.boxShadow = "none";
                      }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="contact-field" style={{ opacity: 0 }}>
                    <label style={labelStyle}>
                      Phone{" "}
                      <span style={{ color: "rgba(255,245,240,0.3)" }}>
                        (optional)
                      </span>
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      placeholder="+1 234 567 890"
                      style={inputStyle}
                      onFocus={(e) => {
                        e.target.style.borderColor = "#FF5A1F";
                        e.target.style.boxShadow =
                          "0 0 0 3px rgba(255,90,31,0.12)";
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor =
                          "rgba(255,90,31,0.15)";
                        e.target.style.boxShadow = "none";
                      }}
                    />
                  </div>
                  <div className="contact-field" style={{ opacity: 0 }}>
                    <label style={labelStyle}>Subject</label>
                    <input
                      type="text"
                      name="subject"
                      required
                      placeholder="I need help with..."
                      style={inputStyle}
                      onFocus={(e) => {
                        e.target.style.borderColor = "#FF5A1F";
                        e.target.style.boxShadow =
                          "0 0 0 3px rgba(255,90,31,0.12)";
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor =
                          "rgba(255,90,31,0.15)";
                        e.target.style.boxShadow = "none";
                      }}
                    />
                  </div>
                </div>

                <div className="contact-field" style={{ opacity: 0 }}>
                  <label style={labelStyle}>Your Message</label>
                  <textarea
                    name="message"
                    required
                    rows={5}
                    placeholder="Tell us about your business and goals..."
                    style={{ ...inputStyle, resize: "none" }}
                    onFocus={(e) => {
                      e.target.style.borderColor = "#FF5A1F";
                      e.target.style.boxShadow =
                        "0 0 0 3px rgba(255,90,31,0.12)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "rgba(255,90,31,0.15)";
                      e.target.style.boxShadow = "none";
                    }}
                  />
                </div>

                <div className="contact-field" style={{ opacity: 0 }}>
                  <HCaptchaWidget
                    onTokenChange={setCaptchaToken}
                    resetKey={captchaResetKey}
                    onLoadError={(msg) => setError(msg)}
                  />
                </div>

                {error && (
                  <p className="text-xs px-1" style={{ color: "#FF5A1F" }}>
                    {error}
                  </p>
                )}

                <div
                  className="contact-field flex flex-col sm:flex-row items-start sm:items-center gap-4"
                  style={{ opacity: 0 }}
                >
                  <button
                    type="submit"
                    disabled={loading}
                    className="group inline-flex items-center gap-3 rounded-full pl-6 pr-1.5 py-1.5 font-semibold text-sm transition-all duration-300 hover:gap-4 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                    style={{
                      background: "linear-gradient(120deg, #0E0E0E, #FF5A1F)",
                      color: "#FFF5F0",
                      
                    }}
                  >
                    {loading ? "Sending…" : data.formCtaLabel}
                    <span
                      className="flex items-center justify-center w-9 h-9 rounded-full transition-transform duration-300 group-hover:scale-110"
                      style={{ background: "rgba(0,0,0,0.15)" }}
                    >
                      <RiArrowRightLine size={16} style={{ color: "#FFF5F0" }} />
                    </span>
                  </button>

                  <a
                    href={data.scheduleUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-medium transition-colors duration-200"
                    style={{ color: "rgba(255,245,240,0.45)" }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.color = "#FFF5F0")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.color =
                        "rgba(255,245,240,0.45)")
                    }
                  >
                    {data.scheduleLabel}
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
