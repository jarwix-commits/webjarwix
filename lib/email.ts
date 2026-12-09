import type {
  EmailAssetIconName,
  EmailBannerVariant,
} from "@/lib/email-assets";

const RESEND_ENDPOINT = "https://api.resend.com/emails";

export interface EmailFieldRow {
  label: string;
  value: string;
  icon?: EmailAssetIconName;
}

interface EmailTimelineStep {
  icon: EmailAssetIconName;
  title: string;
  caption: string;
}

interface EmailCta {
  label: string;
  href: string;
}

interface ResendSendPayload {
  to: string | string[];
  subject: string;
  replyTo?: string;
  html: string;
  text: string;
}

function getEmailConfig() {
  const apiKey = process.env.RESEND_API_KEY?.trim() || "";
  const from = process.env.RESEND_FROM_EMAIL?.trim() || "Jarwix <info@jarwix.com>";
  const teamEmail = process.env.TEAM_NOTIFICATION_EMAIL?.trim() || "info@jarwix.com";
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://jarwix.com").replace(/\/+$/, "");
  return { apiKey, from, teamEmail, siteUrl };
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function inferFieldIcon(label: string, explicit?: EmailAssetIconName): EmailAssetIconName {
  if (explicit) return explicit;
  const key = label.trim().toLowerCase();
  if (key.includes("name") && !key.includes("company")) return "user";
  if (key.includes("email")) return "mail";
  if (key.includes("company") || key.includes("brand") || key.includes("business")) return "building";
  if (key.includes("phone") || key.includes("mobile") || key.includes("whatsapp")) return "phone";
  if (key.includes("website") || key.includes("url") || key.includes("domain")) return "globe";
  if (key.includes("revenue") || key.includes("budget") || key.includes("price")) return "chart";
  if (key.includes("goal")) return "target";
  if (key.includes("challenge") || key.includes("problem")) return "bolt";
  if (key.includes("subject")) return "tag";
  if (key.includes("message") || key.includes("note") || key.includes("detail")) return "message";
  return "checklist";
}

function iconUrl(siteUrl: string, name: EmailAssetIconName): string {
  return `${siteUrl}/api/email-asset/icon/${encodeURIComponent(name)}.png`;
}

function bannerUrl(siteUrl: string, variant: EmailBannerVariant): string {
  return `${siteUrl}/api/email-asset/banner/${encodeURIComponent(variant)}.png`;
}

function formatFieldValueHtml(rawValue: string): string {
  const trimmed = rawValue.trim();
  if (/^https?:\/\/\S+$/i.test(trimmed)) {
    const safeHref = escapeHtml(trimmed);
    return `<a href="${safeHref}" style="color:#FF5A1F;text-decoration:underline;overflow-wrap:anywhere;word-break:break-word;">${safeHref}</a>`;
  }
  return `<span style="white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word;">${escapeHtml(trimmed)}</span>`;
}

function formatRowsHtml(rows: EmailFieldRow[], siteUrl: string): string {
  const cleanRows = rows.filter((r) => r.value.trim().length > 0);
  if (cleanRows.length === 0) return "";

  const rowBlocks = cleanRows
    .map((r, idx) => {
      const icon = inferFieldIcon(r.label, r.icon);
      const borderRule =
        idx < cleanRows.length - 1 ? "border-bottom:1px solid #1E1A18;" : "";
      return `<tr><td class="field-row-cell" style="padding:12px 16px;${borderRule}font-size:0;text-align:left;vertical-align:top;"><div class="field-label-col" style="display:inline-block;width:100%;max-width:168px;vertical-align:top;padding:0 12px 4px 0;box-sizing:border-box;"><table role="presentation" cellspacing="0" cellpadding="0" border="0"><tr><td style="width:24px;vertical-align:middle;padding-right:8px;"><img src="${iconUrl(siteUrl, icon)}" width="20" height="20" alt="" style="display:block;width:20px;height:20px;border-radius:6px;border:0;" /></td><td style="vertical-align:middle;color:#A19893;font-family:'Quicksand',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:13px;font-weight:600;line-height:1.4;">${escapeHtml(r.label)}</td></tr></table></div><div class="field-val-col" style="display:inline-block;width:100%;max-width:336px;vertical-align:top;color:#FFF5F0;font-family:'Quicksand',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:14px;font-weight:600;line-height:1.5;box-sizing:border-box;">${formatFieldValueHtml(r.value)}</div></td></tr>`;
    })
    .join("");

  return `<table class="field-rows-table" role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:20px 0 4px;background-color:#12100F;border:1px solid #261C17;border-radius:14px;border-collapse:separate;box-sizing:border-box;">${rowBlocks}</table>`;
}

function formatTimelineHtml(steps: EmailTimelineStep[], siteUrl: string): string {
  if (steps.length === 0) return "";
  const cards = steps
    .map((step, idx) => {
      const rightGap = idx < steps.length - 1 ? "margin-right:8px;" : "";
      return `<div class="timeline-box" style="display:inline-block;width:100%;max-width:170px;vertical-align:top;${rightGap}margin-bottom:8px;box-sizing:border-box;background-color:#12100F;border:1px solid #261C17;border-radius:12px;padding:12px;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr><td style="padding-bottom:8px;"><img src="${iconUrl(siteUrl, step.icon)}" width="22" height="22" alt="" style="display:block;width:22px;height:22px;border-radius:6px;border:0;" /></td></tr><tr><td style="font-family:'Hanson Bold','Arial Black',Impact,sans-serif;font-size:11px;line-height:1.25;letter-spacing:0.03em;text-transform:uppercase;color:#FFF5F0;padding-bottom:4px;">${escapeHtml(step.title)}</td></tr><tr><td style="font-family:'Quicksand',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:12px;line-height:1.4;color:#9A928D;font-weight:500;">${escapeHtml(step.caption)}</td></tr></table></div>`;
    })
    .join("");

  return `<div class="timeline-wrap" style="margin:18px 0 4px;font-size:0;text-align:left;">${cards}</div>`;
}

function formatRowsText(rows: EmailFieldRow[]): string {
  return rows
    .filter((r) => r.value.trim().length > 0)
    .map((r) => `${r.label}: ${r.value.trim()}`)
    .join("\n");
}

function renderBrandEmail(params: {
  pillTag: string;
  bannerVariant: EmailBannerVariant;
  bannerEyebrow: string;
  bannerTitle: string;
  heading: string;
  intro: string;
  rows?: EmailFieldRow[];
  timeline?: EmailTimelineStep[];
  cta?: EmailCta;
  footerNote?: string;
  siteUrl: string;
}): { html: string; text: string } {
  const rows = params.rows ?? [];
  const timeline = params.timeline ?? [];
  const rowsHtml = formatRowsHtml(rows, params.siteUrl);
  const timelineHtml = formatTimelineHtml(timeline, params.siteUrl);
  const rowsText = formatRowsText(rows);
  const footerNote =
    params.footerNote ??
    "Need immediate assistance? Reply directly to this email or write to info@jarwix.com.";

  const heroBannerSrc = bannerUrl(params.siteUrl, params.bannerVariant);

  const ctaHtml = params.cta
    ? `<table class="cta-btn-wrap" role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:22px 0 4px;"><tr><td align="center" bgcolor="#FF5A1F" style="border-radius:999px;background:linear-gradient(120deg,#1A1412 0%,#FF5A1F 100%);border:1px solid rgba(255,90,31,0.55);"><a class="cta-btn" href="${escapeHtml(params.cta.href)}" style="display:inline-block;padding:13px 26px;font-family:'Quicksand',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:13px;font-weight:700;color:#FFF5F0;text-decoration:none;letter-spacing:0.03em;">${escapeHtml(params.cta.label)} &rarr;</a></td></tr></table>`
    : "";

  const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1.0" />
    <meta name="x-apple-disable-message-reformatting" />
    <meta name="format-detection" content="telephone=no,date=no,address=no,email=no" />
    <meta name="color-scheme" content="dark" />
    <meta name="supported-color-schemes" content="dark" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Quicksand:wght@400;500;600;700&display=swap" rel="stylesheet" />
    <style>
      @font-face {
        font-family: 'Hanson Bold';
        src: url('${escapeHtml(params.siteUrl)}/Hanson-Bold.ttf') format('truetype');
        font-weight: 700;
        font-style: normal;
      }
      body, table, td, a {
        -webkit-text-size-adjust: 100%;
        -ms-text-size-adjust: 100%;
      }
      @media only screen and (max-width: 620px) {
        .email-outer {
          padding: 14px 8px 26px !important;
        }
        .nav-pill-left {
          padding: 9px 8px 9px 14px !important;
        }
        .nav-pill-right {
          padding: 9px 14px 9px 8px !important;
        }
        .nav-logo {
          width: 102px !important;
          height: auto !important;
        }
        .nav-badge {
          font-size: 9px !important;
          padding: 4px 10px !important;
          letter-spacing: 0.08em !important;
        }
        .card-shell {
          border-radius: 16px !important;
        }
        .card-body {
          padding: 20px 16px 22px !important;
        }
        .hero-h1 {
          font-size: 15px !important;
          line-height: 1.3 !important;
          overflow-wrap: anywhere !important;
          word-break: break-word !important;
        }
        .hero-intro {
          font-size: 13.5px !important;
          line-height: 1.55 !important;
        }
        .timeline-box {
          display: block !important;
          max-width: 100% !important;
          width: 100% !important;
          margin-right: 0 !important;
          margin-bottom: 8px !important;
        }
        .field-row-cell {
          padding: 11px 12px !important;
        }
        .field-label-col {
          max-width: 100% !important;
          padding-right: 0 !important;
        }
        .field-val-col {
          max-width: 100% !important;
          padding-left: 28px !important;
        }
        .cta-btn-wrap {
          width: 100% !important;
        }
        .cta-btn {
          display: block !important;
          text-align: center !important;
          padding: 13px 16px !important;
        }
      }
    </style>
  </head>
  <body style="margin:0;padding:0;width:100% !important;background-color:#050505;font-family:'Quicksand',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#FFF5F0;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" class="email-outer" style="width:100%;table-layout:fixed;background-color:#050505;padding:24px 12px 34px;box-sizing:border-box;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:600px;table-layout:fixed;margin:0 auto;">
            <!-- Top Navbar-style Pill -->
            <tr>
              <td style="padding-bottom:12px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;background-color:#0E0E0E;border:1px solid #2A1B14;border-radius:999px;border-collapse:separate;">
                  <tr>
                    <td align="left" class="nav-pill-left" style="padding:11px 8px 11px 20px;vertical-align:middle;">
                      <a href="${escapeHtml(params.siteUrl)}" style="text-decoration:none;">
                        <img class="nav-logo" src="${escapeHtml(params.siteUrl)}/logo.png" width="124" alt="Jarwix" style="display:block;width:124px;max-width:100%;height:auto;border:0;" />
                      </a>
                    </td>
                    <td align="right" class="nav-pill-right" style="padding:11px 20px 11px 8px;vertical-align:middle;">
                      <span class="nav-badge" style="display:inline-block;padding:5px 12px;border-radius:999px;background-color:#1A110D;border:1px solid #3D2115;font-family:'Quicksand',sans-serif;font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#FF5A1F;white-space:nowrap;">${escapeHtml(params.pillTag)}</span>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Main Branded Card -->
            <tr>
              <td class="card-shell" style="background-color:#0E0E0E;border:1px solid #261A14;border-radius:20px;overflow:hidden;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;table-layout:fixed;">
                  <!-- Website Hero Banner PNG -->
                  <tr>
                    <td style="padding:0;line-height:0;border-bottom:1px solid #241914;">
                      <img src="${escapeHtml(heroBannerSrc)}" alt="${escapeHtml(params.bannerTitle)}" style="display:block;width:100%;max-width:600px;height:auto;border:0;" />
                    </td>
                  </tr>

                  <!-- Card Body -->
                  <tr>
                    <td class="card-body" style="padding:26px 26px 28px;overflow-wrap:anywhere;">
                      <h1 class="hero-h1" style="margin:0 0 10px;font-family:'Hanson Bold','Arial Black',Impact,sans-serif;font-size:20px;line-height:1.18;letter-spacing:0.01em;text-transform:uppercase;color:#FFF5F0;font-weight:700;overflow-wrap:anywhere;">${escapeHtml(params.heading)}</h1>
                      <p class="hero-intro" style="margin:0;font-family:'Quicksand',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:15px;line-height:1.65;color:#CEC5C0;font-weight:500;">${escapeHtml(params.intro)}</p>
                      ${timelineHtml}
                      ${rowsHtml}
                      ${ctaHtml}
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Website Footer -->
            <tr>
              <td style="padding:20px 10px 0;text-align:center;">
                <p style="margin:0 0 10px;font-family:'Quicksand',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:12px;line-height:1.6;color:#8E8680;">${escapeHtml(footerNote)}</p>
                <p style="margin:0 0 8px;font-family:'Quicksand',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:12px;line-height:1.8;color:#6E6661;">
                  <a href="${escapeHtml(params.siteUrl)}/services" style="color:#A89F9A;text-decoration:none;">Services</a>
                  &nbsp;&middot;&nbsp;
                  <a href="${escapeHtml(params.siteUrl)}/portfolio" style="color:#A89F9A;text-decoration:none;">Portfolio</a>
                  &nbsp;&middot;&nbsp;
                  <a href="${escapeHtml(params.siteUrl)}/blog" style="color:#A89F9A;text-decoration:none;">Blog</a>
                  &nbsp;&middot;&nbsp;
                  <a href="${escapeHtml(params.siteUrl)}/contact" style="color:#A89F9A;text-decoration:none;">Contact</a>
                </p>
                <p style="margin:0;font-family:'Quicksand',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:11px;color:#5D5652;">
                  Jarwix &middot; <a href="${escapeHtml(params.siteUrl)}" style="color:#FF5A1F;text-decoration:none;">${escapeHtml(params.siteUrl)}</a>
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const textLines = [
    `JARWIX — ${params.bannerEyebrow}`,
    params.heading.toUpperCase(),
    "",
    params.intro,
    ...(timeline.length
      ? ["", ...timeline.map((s, idx) => `${idx + 1}. ${s.title}: ${s.caption}`)]
      : []),
    ...(rowsText ? ["", rowsText] : []),
    ...(params.cta ? ["", `${params.cta.label}: ${params.cta.href}`] : []),
    "",
    "---",
    footerNote,
    params.siteUrl,
  ];

  return { html, text: textLines.join("\n") };
}

/** Sends a single transactional email via Resend REST API with timeout and error logging. */
export async function sendResendEmail(payload: ResendSendPayload): Promise<boolean> {
  const { apiKey, from } = getEmailConfig();
  if (!apiKey) {
    console.warn("[email/resend] RESEND_API_KEY is not configured; skipping email send.");
    return false;
  }

  try {
    const res = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: payload.to,
        subject: payload.subject,
        replyTo: payload.replyTo,
        html: payload.html,
        text: payload.text,
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      const errorText = await res.text().catch(() => "");
      console.error(`[email/resend] HTTP ${res.status}:`, errorText);
      return false;
    }

    return true;
  } catch (err) {
    console.error("[email/resend] Request failed:", err);
    return false;
  }
}

async function dispatchDualEmails(
  userMail: ResendSendPayload | null,
  teamMail: ResendSendPayload
) {
  const jobs: Promise<boolean>[] = [sendResendEmail(teamMail)];
  if (userMail) {
    jobs.push(sendResendEmail(userMail));
  }
  await Promise.allSettled(jobs);
}

/** Sends visitor confirmation + team notification for /api/contact submissions. */
export async function sendContactEmails(params: {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  subject: string;
  message: string;
}) {
  const { teamEmail, siteUrl } = getEmailConfig();

  const summaryRows: EmailFieldRow[] = [
    { label: "Name", value: params.name, icon: "user" },
    { label: "Email", value: params.email, icon: "mail" },
    ...(params.phone ? [{ label: "Phone", value: params.phone, icon: "phone" as const }] : []),
    { label: "Subject", value: params.subject, icon: "tag" },
    { label: "Message", value: params.message, icon: "message" },
  ];

  const userTemplate = renderBrandEmail({
    pillTag: "Contact",
    bannerVariant: "contact-user",
    bannerEyebrow: "Message Received",
    bannerTitle: "We Got Your Message.",
    heading: `Thanks for reaching out, ${params.name}.`,
    intro:
      "We've logged your inquiry and our strategists will review it and reply within 1 business day.",
    timeline: [
      { icon: "check", title: "1. Logged", caption: "Inquiry safely received" },
      { icon: "sparkles", title: "2. Review", caption: "Matched to our team" },
      { icon: "clock", title: "3. Response", caption: "Reply within 24 hours" },
    ],
    rows: [
      { label: "Subject", value: params.subject, icon: "tag" },
      { label: "Message", value: params.message, icon: "message" },
    ],
    cta: { label: "Explore Our Services", href: `${siteUrl}/services` },
    footerNote: "If you have extra context to share, just reply directly to this email.",
    siteUrl,
  });

  const teamTemplate = renderBrandEmail({
    pillTag: "New Lead",
    bannerVariant: "contact-team",
    bannerEyebrow: "Inbound Contact",
    bannerTitle: "New Lead Inquiry.",
    heading: `${params.name} submitted the contact form`,
    intro: `Lead reference #${params.id}. Hit Reply to respond directly to ${params.email}.`,
    rows: summaryRows,
    cta: { label: `Reply to ${params.name}`, href: `mailto:${params.email}` },
    footerNote: "Sent automatically from jarwix.com contact form.",
    siteUrl,
  });

  await dispatchDualEmails(
    {
      to: params.email,
      subject: `We received your message: ${params.subject}`,
      replyTo: teamEmail,
      ...userTemplate,
    },
    {
      to: teamEmail,
      subject: `[New Lead] ${params.subject} — ${params.name}`,
      replyTo: params.email,
      ...teamTemplate,
    }
  );
}

/** Sends visitor confirmation + team notification for /api/audit requests. */
export async function sendAuditRequestEmails(params: {
  id: string;
  email: string;
  name?: string | null;
  company?: string | null;
  phoneNumber?: string | null;
  websiteUrl?: string | null;
  revenue?: string | null;
  primaryGoal?: string | null;
  biggestChallenge?: string | null;
}) {
  const { teamEmail, siteUrl } = getEmailConfig();
  const displayName = params.name?.trim() || "there";

  const rows: EmailFieldRow[] = [
    { label: "Email", value: params.email, icon: "mail" },
    ...(params.name ? [{ label: "Name", value: params.name, icon: "user" as const }] : []),
    ...(params.company ? [{ label: "Company", value: params.company, icon: "building" as const }] : []),
    ...(params.phoneNumber ? [{ label: "Phone", value: params.phoneNumber, icon: "phone" as const }] : []),
    ...(params.websiteUrl ? [{ label: "Website", value: params.websiteUrl, icon: "globe" as const }] : []),
    ...(params.revenue ? [{ label: "Revenue", value: params.revenue, icon: "chart" as const }] : []),
    ...(params.primaryGoal ? [{ label: "Primary Goal", value: params.primaryGoal, icon: "target" as const }] : []),
    ...(params.biggestChallenge
      ? [{ label: "Challenge", value: params.biggestChallenge, icon: "bolt" as const }]
      : []),
  ];

  const userTemplate = renderBrandEmail({
    pillTag: "Free Audit",
    bannerVariant: "audit-user",
    bannerEyebrow: "Free Growth Audit",
    bannerTitle: "Your Audit Request Is In.",
    heading: `Got it${displayName !== "there" ? `, ${displayName}` : ""}.`,
    intro:
      "Thanks for requesting a free website & growth audit. Our strategists are reviewing your digital presence and will send your tailored recommendations shortly.",
    timeline: [
      { icon: "check", title: "1. Received", caption: "Details captured" },
      { icon: "target", title: "2. Deep Audit", caption: "SEO, UX & growth check" },
      { icon: "clock", title: "3. Walkthrough", caption: "Sent within 24 hours" },
    ],
    rows: rows.filter((r) => r.label !== "Email"),
    cta: { label: "See What We Build", href: `${siteUrl}/services` },
    footerNote: "Have links or extra notes? Simply reply directly to this email.",
    siteUrl,
  });

  const teamTemplate = renderBrandEmail({
    pillTag: "Audit Alert",
    bannerVariant: "audit-team",
    bannerEyebrow: "New Audit Lead",
    bannerTitle: "New Audit Request.",
    heading: `Audit requested by ${params.company || params.name || params.email}`,
    intro: `Audit reference #${params.id}. Hit Reply to email ${params.email} directly.`,
    rows,
    cta: {
      label: `Reply to ${params.name || params.company || "Lead"}`,
      href: `mailto:${params.email}`,
    },
    footerNote: "Sent automatically from jarwix.com Free Audit modal.",
    siteUrl,
  });

  await dispatchDualEmails(
    {
      to: params.email,
      subject: "We received your Free Audit request — Jarwix",
      replyTo: teamEmail,
      ...userTemplate,
    },
    {
      to: teamEmail,
      subject: `[Audit Request] ${params.company || params.name || params.email}`,
      replyTo: params.email,
      ...teamTemplate,
    }
  );
}

/** Sends visitor confirmation (if email exists) + team notification for custom /api/forms submissions. */
export async function sendCustomFormEmails(params: {
  id: string;
  pageSlug: string;
  formTitle?: string | null;
  visitorEmail?: string | null;
  visitorName?: string | null;
  entries: EmailFieldRow[];
}) {
  const { teamEmail, siteUrl } = getEmailConfig();
  const title = params.formTitle?.trim() || `/${params.pageSlug} form`;
  const greetingName = params.visitorName?.trim();

  const userTemplate = params.visitorEmail
    ? renderBrandEmail({
        pillTag: "Confirmation",
        bannerVariant: "form-user",
        bannerEyebrow: "Submission Confirmed",
        bannerTitle: "We Got Your Submission.",
        heading: greetingName
          ? `Thanks, ${greetingName} — we received your response.`
          : "Thanks — we received your submission.",
        intro: `We've logged your response on "${title}" and will follow up shortly.`,
        rows: params.entries,
        cta: { label: "Visit Jarwix", href: siteUrl },
        siteUrl,
      })
    : null;

  const teamTemplate = renderBrandEmail({
    pillTag: "Form Alert",
    bannerVariant: "form-team",
    bannerEyebrow: "Custom Form",
    bannerTitle: "New Form Response.",
    heading: `New submission on ${title}`,
    intro: `Submission #${params.id} from /${params.pageSlug}.${
      params.visitorEmail ? ` Hit Reply to reach ${params.visitorEmail}.` : ""
    }`,
    rows: params.entries,
    cta: params.visitorEmail
      ? { label: "Reply to Submitter", href: `mailto:${params.visitorEmail}` }
      : { label: "View Page", href: `${siteUrl}/${params.pageSlug}` },
    footerNote: "Sent automatically from jarwix.com CustomPage form.",
    siteUrl,
  });

  await dispatchDualEmails(
    params.visitorEmail && userTemplate
      ? {
          to: params.visitorEmail,
          subject: `We received your ${title} submission — Jarwix`,
          replyTo: teamEmail,
          ...userTemplate,
        }
      : null,
    {
      to: teamEmail,
      subject: `[Form: ${title}] New submission`,
      replyTo: params.visitorEmail || undefined,
      ...teamTemplate,
    }
  );
}

/** Sends welcome email + team notification for /api/subscribe signups. */
export async function sendSubscribeEmails(params: { email: string }) {
  const { teamEmail, siteUrl } = getEmailConfig();

  const userTemplate = renderBrandEmail({
    pillTag: "Newsletter",
    bannerVariant: "subscribe-user",
    bannerEyebrow: "Jarwix Journal",
    bannerTitle: "Welcome To The Inner Circle.",
    heading: "You're subscribed to Jarwix updates.",
    intro:
      "Thanks for joining. Expect practical digital marketing, technical SEO, high-converting web engineering, and AI automation playbooks—never fluff.",
    timeline: [
      { icon: "sparkles", title: "Growth Playbooks", caption: "SEO & demand frameworks" },
      { icon: "bolt", title: "AI Workflows", caption: "Real automation systems" },
      { icon: "globe", title: "Case Insights", caption: "Shipped engineering wins" },
    ],
    cta: { label: "Read Our Journal", href: `${siteUrl}/blog` },
    footerNote: "Reply anytime if you'd like to discuss a project or ask a question.",
    siteUrl,
  });

  const teamTemplate = renderBrandEmail({
    pillTag: "Subscriber",
    bannerVariant: "subscribe-team",
    bannerEyebrow: "Newsletter Signup",
    bannerTitle: "New Subscriber Joined.",
    heading: "Someone subscribed to the newsletter",
    intro: "A new visitor signed up from jarwix.com.",
    rows: [{ label: "Email", value: params.email, icon: "mail" }],
    cta: { label: `Email ${params.email}`, href: `mailto:${params.email}` },
    footerNote: "Sent automatically from jarwix.com newsletter form.",
    siteUrl,
  });

  await dispatchDualEmails(
    {
      to: params.email,
      subject: "Welcome to Jarwix",
      replyTo: teamEmail,
      ...userTemplate,
    },
    {
      to: teamEmail,
      subject: `[Newsletter] New subscriber: ${params.email}`,
      replyTo: params.email,
      ...teamTemplate,
    }
  );
}
