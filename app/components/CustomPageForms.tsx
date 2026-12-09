"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { RiArrowRightLine, RiCheckLine } from "@remixicon/react";
import AuditModalTrigger from "./AuditModalTrigger";
import HCaptchaWidget from "./HCaptchaWidget";
import MultiStepAuditForm from "./MultiStepAuditForm";
import type { CustomFormField } from "@/lib/cms-schemas";

/** Renders a primary or secondary CTA button routing to the Audit modal, internal path, or external URL. */
export function PageActionLink({
  label,
  href,
  variant = "primary",
}: {
  label: string;
  href: string;
  variant?: "primary" | "secondary";
}) {
  const isModal = href === "#audit" || href === "#";
  const isExternal = href.startsWith("https://") || href.startsWith("http://");

  if (variant === "secondary") {
    if (isModal) {
      return (
        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event("open-audit-modal"))}
          className="text-sm font-semibold px-4 py-2 transition-colors hover:text-[#FFF5F0] cursor-pointer"
          style={{ color: "rgba(255,245,240,0.58)" }}
        >
          {label}
        </button>
      );
    }
    if (isExternal) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-semibold px-4 py-2 transition-colors hover:text-[#FFF5F0]"
          style={{ color: "rgba(255,245,240,0.58)" }}
        >
          {label}
        </a>
      );
    }
    return (
      <Link
        href={href}
        className="text-sm font-semibold px-4 py-2 transition-colors hover:text-[#FFF5F0]"
        style={{ color: "rgba(255,245,240,0.58)" }}
      >
        {label}
      </Link>
    );
  }

  const primaryClass =
    "group inline-flex items-center gap-3 rounded-full pl-6 pr-1.5 py-1.5 font-semibold text-sm transition-all duration-300 hover:gap-4";
  const primaryStyle = {
    background: "linear-gradient(120deg, #0E0E0E, #FF5A1F)",
    color: "#FFF5F0",
  };

  if (isModal) {
    return (
      <AuditModalTrigger
        label={label}
        className={primaryClass}
        style={primaryStyle}
      />
    );
  }

  if (isExternal) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={primaryClass}
        style={primaryStyle}
      >
        {label}
        <span
          className="flex items-center justify-center w-9 h-9 rounded-full transition-transform duration-300 group-hover:scale-110"
          style={{ background: "rgba(0,0,0,0.15)" }}
        >
          <RiArrowRightLine size={16} />
        </span>
      </a>
    );
  }

  return (
    <Link href={href} className={primaryClass} style={primaryStyle}>
      {label}
      <span
        className="flex items-center justify-center w-9 h-9 rounded-full transition-transform duration-300 group-hover:scale-110"
        style={{ background: "rgba(0,0,0,0.15)" }}
      >
        <RiArrowRightLine size={16} />
      </span>
    </Link>
  );
}

/** Accessible FAQ accordion block for composable custom pages. */
export function CustomPageFaqAccordion({
  items,
}: {
  items: { q: string; a: string }[];
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-0">
      {items.map((item, i) => {
        const isOpen = openIndex === i;
        return (
          <div
            key={`${item.q}-${i}`}
            className="border-t"
            style={{ borderColor: "rgba(255,245,240,0.08)" }}
          >
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : i)}
              className="w-full flex items-center justify-between py-5 text-left gap-4 cursor-pointer"
            >
              <span
                className="text-sm sm:text-base font-medium"
                style={{ color: "#FFF5F0" }}
              >
                {item.q}
              </span>
              <span
                className="text-lg shrink-0 transition-transform duration-300"
                style={{
                  color: "#FF5A1F",
                  transform: isOpen ? "rotate(45deg)" : "rotate(0deg)",
                }}
              >
                +
              </span>
            </button>
            {isOpen && (
              <p
                className="text-xs sm:text-sm leading-relaxed pb-5 pr-8"
                style={{ color: "rgba(255,245,240,0.58)" }}
              >
                {item.a}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}

function computeCountdown(targetIso: string) {
  const diff = Date.parse(targetIso) - Date.now();
  if (Number.isNaN(diff) || diff <= 0) {
    return { expired: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const totalSec = Math.floor(diff / 1000);
  return {
    expired: false,
    days: Math.floor(totalSec / 86400),
    hours: Math.floor((totalSec % 86400) / 3600),
    minutes: Math.floor((totalSec % 3600) / 60),
    seconds: totalSec % 60,
  };
}

/** Hydration-safe live countdown widget for launch & promo pages. */
export function CustomPageCountdown({
  targetIso,
  expiredLabel,
}: {
  targetIso: string;
  expiredLabel: string;
}) {
  const [remaining, setRemaining] = useState<{
    expired: boolean;
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  } | null>(null);

  useEffect(() => {
    const initial = window.setTimeout(() => setRemaining(computeCountdown(targetIso)), 0);
    const interval = window.setInterval(() => setRemaining(computeCountdown(targetIso)), 1000);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(interval);
    };
  }, [targetIso]);

  if (remaining?.expired) {
    return (
      <p
        className="text-sm font-semibold tracking-wider uppercase"
        style={{ color: "#FF5A1F" }}
      >
        {expiredLabel}
      </p>
    );
  }

  const units = [
    { label: "Days", value: remaining ? String(remaining.days).padStart(2, "0") : "--" },
    { label: "Hours", value: remaining ? String(remaining.hours).padStart(2, "0") : "--" },
    { label: "Mins", value: remaining ? String(remaining.minutes).padStart(2, "0") : "--" },
    { label: "Secs", value: remaining ? String(remaining.seconds).padStart(2, "0") : "--" },
  ];

  return (
    <div className="grid grid-cols-4 gap-3 sm:gap-4 max-w-lg mx-auto">
      {units.map((u) => (
        <div
          key={u.label}
          className="rounded-2xl py-4 px-2 text-center"
          style={{
            background: "rgba(255,245,240,0.03)",
            border: "1px solid rgba(255,90,31,0.22)",
          }}
        >
          <p
            className="text-2xl sm:text-4xl tabular-nums leading-none mb-1.5"
            style={{ fontFamily: '"Hanson Bold", serif', color: "#FF5A1F" }}
          >
            {u.value}
          </p>
          <p
            className="text-[10px] tracking-[0.18em] uppercase"
            style={{ color: "rgba(255,245,240,0.5)" }}
          >
            {u.label}
          </p>
        </div>
      ))}
    </div>
  );
}

/** Inline interactive forms (newsletter, contact, growth audit, or custom field schemas) for CustomPages. */
export function CustomPageInlineForm({
  variant,
  pageSlug,
  formTitle,
  fields,
  submitLabel,
  successTitle,
  successMessage,
}: {
  variant: "contact" | "newsletter" | "audit" | "custom";
  pageSlug?: string;
  formTitle?: string;
  fields?: CustomFormField[];
  submitLabel?: string;
  successTitle?: string;
  successMessage?: string;
}) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [customValues, setCustomValues] = useState<Record<string, string | boolean>>({});
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaResetKey, setCaptchaResetKey] = useState(0);

  if (variant === "custom") {
    const activeFields = fields ?? [];
    const handleCustomSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!pageSlug) return;
      setStatus("loading");
      setFeedback("");
      try {
        const res = await fetch("/api/forms", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            pageSlug,
            formTitle: formTitle ?? null,
            values: customValues,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to submit form.");
        setStatus("success");
        setFeedback(successMessage || "Thank you! Your response has been saved.");
        setCustomValues({});
      } catch (err) {
        setStatus("error");
        setFeedback(err instanceof Error ? err.message : "Failed to submit form.");
      }
    };

    if (status === "success") {
      return (
        <div
          className="rounded-2xl p-8 text-center max-w-xl mx-auto"
          style={{
            background: "#121212",
            border: "1px solid rgba(255,90,31,0.25)",
          }}
        >
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4"
            style={{ background: "rgba(255,90,31,0.14)" }}
          >
            <RiCheckLine size={24} style={{ color: "#FF5A1F" }} />
          </div>
          <p
            className="text-lg uppercase mb-2"
            style={{ fontFamily: '"Hanson Bold", serif', color: "#FFF5F0" }}
          >
            {successTitle || "Submission received"}
          </p>
          <p className="text-xs sm:text-sm" style={{ color: "rgba(255,245,240,0.6)" }}>
            {feedback}
          </p>
        </div>
      );
    }

    return (
      <form onSubmit={handleCustomSubmit} className="max-w-xl mx-auto space-y-4">
        {activeFields.map((field) => {
          const val = customValues[field.name];
          if (field.type === "checkbox") {
            return (
              <label
                key={field.name}
                className="flex items-start gap-3 text-xs sm:text-sm cursor-pointer"
                style={{ color: "rgba(255,245,240,0.78)" }}
              >
                <input
                  type="checkbox"
                  required={field.required}
                  checked={val === true}
                  onChange={(e) =>
                    setCustomValues((prev) => ({
                      ...prev,
                      [field.name]: e.target.checked,
                    }))
                  }
                  className="mt-1 accent-[#FF5A1F]"
                />
                <span>
                  {field.label}
                  {field.required && <span style={{ color: "#FF5A1F" }}> *</span>}
                </span>
              </label>
            );
          }

          return (
            <div key={field.name} className="space-y-1.5">
              <label
                className="block text-xs font-medium"
                style={{ color: "rgba(255,245,240,0.72)" }}
              >
                {field.label}
                {field.required && <span style={{ color: "#FF5A1F" }}> *</span>}
              </label>
              {field.type === "textarea" ? (
                <textarea
                  rows={4}
                  required={field.required}
                  value={typeof val === "string" ? val : ""}
                  onChange={(e) =>
                    setCustomValues((prev) => ({
                      ...prev,
                      [field.name]: e.target.value,
                    }))
                  }
                  placeholder={field.placeholder ?? ""}
                  className="w-full rounded-xl bg-[#121212] px-4 py-3 text-sm text-[#FFF5F0] outline-none border border-[rgba(255,90,31,0.18)] focus:border-[#FF5A1F] resize-none"
                />
              ) : field.type === "select" ? (
                <select
                  required={field.required}
                  value={typeof val === "string" ? val : ""}
                  onChange={(e) =>
                    setCustomValues((prev) => ({
                      ...prev,
                      [field.name]: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl bg-[#121212] px-4 py-3 text-sm text-[#FFF5F0] outline-none border border-[rgba(255,90,31,0.18)] focus:border-[#FF5A1F]"
                >
                  <option value="">
                    {field.placeholder || "Select an option..."}
                  </option>
                  {(field.options ?? []).map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type={field.type}
                  required={field.required}
                  value={typeof val === "string" ? val : ""}
                  onChange={(e) =>
                    setCustomValues((prev) => ({
                      ...prev,
                      [field.name]: e.target.value,
                    }))
                  }
                  placeholder={field.placeholder ?? ""}
                  className="w-full rounded-xl bg-[#121212] px-4 py-3 text-sm text-[#FFF5F0] outline-none border border-[rgba(255,90,31,0.18)] focus:border-[#FF5A1F]"
                />
              )}
            </div>
          );
        })}
        {feedback && (
          <p className="text-xs" style={{ color: "#FF5A1F" }}>
            {feedback}
          </p>
        )}
        <button
          type="submit"
          disabled={status === "loading"}
          className="group inline-flex items-center gap-3 rounded-full pl-6 pr-1.5 py-1.5 font-semibold text-sm transition-all duration-300 hover:gap-4 cursor-pointer disabled:opacity-50"
          style={{
            background: "linear-gradient(120deg, #0E0E0E, #FF5A1F)",
            color: "#FFF5F0",
          }}
        >
          {status === "loading" ? "Submitting..." : submitLabel || "Submit"}
          <span
            className="flex items-center justify-center w-9 h-9 rounded-full"
            style={{ background: "rgba(0,0,0,0.15)" }}
          >
            <RiArrowRightLine size={16} />
          </span>
        </button>
      </form>
    );
  }

  if (variant === "audit") {
    return (
      <div className="max-w-2xl mx-auto">
        <MultiStepAuditForm />
      </div>
    );
  }

  if (variant === "newsletter") {
    const handleSubscribe = async (e: React.FormEvent) => {
      e.preventDefault();
      setStatus("loading");
      setFeedback("");
      try {
        const res = await fetch("/api/subscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Subscription failed.");
        setStatus("success");
        setFeedback(data.message || "Subscribed.");
        setEmail("");
      } catch (err) {
        setStatus("error");
        setFeedback(err instanceof Error ? err.message : "Failed to subscribe.");
      }
    };

    return (
      <form
        onSubmit={handleSubscribe}
        className="max-w-md mx-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
      >
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@company.com"
          className="flex-1 rounded-full bg-[#121212] px-5 py-3 text-sm text-[#FFF5F0] outline-none border border-[rgba(255,90,31,0.2)] focus:border-[#FF5A1F]"
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="rounded-full px-6 py-3 text-sm font-semibold cursor-pointer transition-opacity disabled:opacity-50"
          style={{
            background: "linear-gradient(120deg, #0E0E0E, #FF5A1F)",
            color: "#FFF5F0",
          }}
        >
          {status === "loading" ? "Submitting..." : "Subscribe"}
        </button>
        {feedback && (
          <p
            className="sm:hidden text-xs mt-1"
            style={{ color: status === "success" ? "#22C55E" : "#FF5A1F" }}
          >
            {feedback}
          </p>
        )}
      </form>
    );
  }

  const handleContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback("");
    if (process.env.NEXT_PUBLIC_HCAPTCHA_SITE_KEY && !captchaToken) {
      setStatus("error");
      setFeedback("Please complete the security check before sending.");
      return;
    }
    setStatus("loading");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message, captchaToken }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send message.");
      setStatus("success");
      setFeedback("Received. Our team will respond shortly.");
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (err) {
      setStatus("error");
      setFeedback(err instanceof Error ? err.message : "Failed to send message.");
      setCaptchaToken(null);
      setCaptchaResetKey((k) => k + 1);
    }
  };

  if (status === "success") {
    return (
      <div
        className="rounded-2xl p-8 text-center max-w-xl mx-auto"
        style={{
          background: "#121212",
          border: "1px solid rgba(255,90,31,0.25)",
        }}
      >
        <div
          className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4"
          style={{ background: "rgba(255,90,31,0.14)" }}
        >
          <RiCheckLine size={24} style={{ color: "#FF5A1F" }} />
        </div>
        <p
          className="text-lg uppercase mb-2"
          style={{ fontFamily: '"Hanson Bold", serif', color: "#FFF5F0" }}
        >
          Message received
        </p>
        <p className="text-xs sm:text-sm" style={{ color: "rgba(255,245,240,0.6)" }}>
          {feedback}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleContact} className="max-w-xl mx-auto space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          className="w-full rounded-xl bg-[#121212] px-4 py-3 text-sm text-[#FFF5F0] outline-none border border-[rgba(255,90,31,0.18)] focus:border-[#FF5A1F]"
        />
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email address"
          className="w-full rounded-xl bg-[#121212] px-4 py-3 text-sm text-[#FFF5F0] outline-none border border-[rgba(255,90,31,0.18)] focus:border-[#FF5A1F]"
        />
      </div>
      <input
        type="text"
        required
        value={subject}
        onChange={(e) => setSubject(e.target.value)}
        placeholder="Subject"
        className="w-full rounded-xl bg-[#121212] px-4 py-3 text-sm text-[#FFF5F0] outline-none border border-[rgba(255,90,31,0.18)] focus:border-[#FF5A1F]"
      />
      <textarea
        required
        rows={4}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Tell us what you need..."
        className="w-full rounded-xl bg-[#121212] px-4 py-3 text-sm text-[#FFF5F0] outline-none border border-[rgba(255,90,31,0.18)] focus:border-[#FF5A1F] resize-none"
      />
      <HCaptchaWidget
        onTokenChange={setCaptchaToken}
        resetKey={captchaResetKey}
        onLoadError={(msg) => {
          setStatus("error");
          setFeedback(msg);
        }}
      />
      {feedback && (
        <p className="text-xs" style={{ color: "#FF5A1F" }}>
          {feedback}
        </p>
      )}
      <button
        type="submit"
        disabled={status === "loading"}
        className="group inline-flex items-center gap-3 rounded-full pl-6 pr-1.5 py-1.5 font-semibold text-sm transition-all duration-300 hover:gap-4 cursor-pointer disabled:opacity-50"
        style={{
          background: "linear-gradient(120deg, #0E0E0E, #FF5A1F)",
          color: "#FFF5F0",
        }}
      >
        {status === "loading" ? "Sending..." : "Send Message"}
        <span
          className="flex items-center justify-center w-9 h-9 rounded-full"
          style={{ background: "rgba(0,0,0,0.15)" }}
        >
          <RiArrowRightLine size={16} />
        </span>
      </button>
    </form>
  );
}
