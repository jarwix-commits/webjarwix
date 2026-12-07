const RESEND_ENDPOINT = "https://api.resend.com/emails";

export interface EmailFieldRow {
  label: string;
  value: string;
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

function formatRowsHtml(rows: EmailFieldRow[]): string {
  const cleanRows = rows.filter((r) => r.value.trim().length > 0);
  if (cleanRows.length === 0) return "";
  const cells = cleanRows
    .map(
      (r) => `
      <tr>
        <td style="padding:10px 0;border-bottom:1px solid #222222;color:#9a928d;font-size:13px;width:150px;vertical-align:top;">
          ${escapeHtml(r.label)}
        </td>
        <td style="padding:10px 0;border-bottom:1px solid #222222;color:#fff5f0;font-size:14px;line-height:1.5;white-space:pre-wrap;vertical-align:top;">
          ${escapeHtml(r.value)}
        </td>
      </tr>`
    )
    .join("");
  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:20px 0 8px;border-collapse:collapse;">${cells}</table>`;
}

function formatRowsText(rows: EmailFieldRow[]): string {
  return rows
    .filter((r) => r.value.trim().length > 0)
    .map((r) => `${r.label}: ${r.value}`)
    .join("\n");
}

function renderBrandEmail(params: {
  eyebrow: string;
  heading: string;
  intro: string;
  rows?: EmailFieldRow[];
  footerNote?: string;
  siteUrl: string;
}): { html: string; text: string } {
  const rows = params.rows ?? [];
  const rowsHtml = formatRowsHtml(rows);
  const rowsText = formatRowsText(rows);
  const footerNote =
    params.footerNote ??
    "Need immediate assistance? Reply directly to this email or write to info@jarwix.com.";

  const html = `<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:0;background-color:#050505;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#fff5f0;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#050505;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#0e0e0e;border:1px solid #241915;border-radius:16px;padding:32px;">
            <tr>
              <td>
                <p style="margin:0 0 12px;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#ff5a1f;font-weight:700;">
                  ${escapeHtml(params.eyebrow)}
                </p>
                <h1 style="margin:0 0 14px;font-size:24px;line-height:1.25;color:#fff5f0;font-weight:700;">
                  ${escapeHtml(params.heading)}
                </h1>
                <p style="margin:0 0 12px;font-size:15px;line-height:1.6;color:#d6cdc8;">
                  ${escapeHtml(params.intro)}
                </p>
                ${rowsHtml}
                <p style="margin:24px 0 0;padding-top:18px;border-top:1px solid #222222;font-size:12px;line-height:1.5;color:#8e8680;">
                  ${escapeHtml(footerNote)}<br/>
                  <a href="${escapeHtml(params.siteUrl)}" style="color:#ff5a1f;text-decoration:none;">${escapeHtml(params.siteUrl)}</a>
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
    params.eyebrow.toUpperCase(),
    "",
    params.heading,
    "",
    params.intro,
    ...(rowsText ? ["", rowsText] : []),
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
    { label: "Name", value: params.name },
    { label: "Email", value: params.email },
    ...(params.phone ? [{ label: "Phone", value: params.phone }] : []),
    { label: "Subject", value: params.subject },
    { label: "Message", value: params.message },
  ];

  const userTemplate = renderBrandEmail({
    eyebrow: "Jarwix · Message Received",
    heading: `Thanks for reaching out, ${params.name}.`,
    intro:
      "We've received your message and our team will review it and get back to you within 1 business day.",
    rows: [
      { label: "Subject", value: params.subject },
      { label: "Message", value: params.message },
    ],
    footerNote: "If you have extra context to share, just reply directly to this email.",
    siteUrl,
  });

  const teamTemplate = renderBrandEmail({
    eyebrow: "New Contact Lead",
    heading: `${params.name} submitted the contact form`,
    intro: `Lead reference #${params.id}. Hit Reply to respond directly to ${params.email}.`,
    rows: summaryRows,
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
    { label: "Email", value: params.email },
    ...(params.name ? [{ label: "Name", value: params.name }] : []),
    ...(params.company ? [{ label: "Company", value: params.company }] : []),
    ...(params.phoneNumber ? [{ label: "Phone", value: params.phoneNumber }] : []),
    ...(params.websiteUrl ? [{ label: "Website", value: params.websiteUrl }] : []),
    ...(params.revenue ? [{ label: "Revenue", value: params.revenue }] : []),
    ...(params.primaryGoal ? [{ label: "Primary Goal", value: params.primaryGoal }] : []),
    ...(params.biggestChallenge
      ? [{ label: "Challenge", value: params.biggestChallenge }]
      : []),
  ];

  const userTemplate = renderBrandEmail({
    eyebrow: "Jarwix · Free Growth Audit",
    heading: `Got it${displayName !== "there" ? `, ${displayName}` : ""} — your audit request is in.`,
    intro:
      "Thanks for requesting a free website & growth audit. Our strategists are reviewing your details and will follow up shortly.",
    rows: rows.filter((r) => r.label !== "Email"),
    footerNote: "Have links or extra notes? Simply reply to this email.",
    siteUrl,
  });

  const teamTemplate = renderBrandEmail({
    eyebrow: "New Free Audit Request",
    heading: `Audit requested by ${params.company || params.name || params.email}`,
    intro: `Audit reference #${params.id}. Hit Reply to email ${params.email} directly.`,
    rows,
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
        eyebrow: `Jarwix · ${title}`,
        heading: greetingName
          ? `Thanks, ${greetingName} — we received your submission.`
          : "Thanks — we received your submission.",
        intro: `We've logged your response on "${title}" and will get back to you soon.`,
        rows: params.entries,
        siteUrl,
      })
    : null;

  const teamTemplate = renderBrandEmail({
    eyebrow: "Custom Form Submission",
    heading: `New submission on ${title}`,
    intro: `Submission #${params.id} from /${params.pageSlug}.${
      params.visitorEmail ? ` Hit Reply to reach ${params.visitorEmail}.` : ""
    }`,
    rows: params.entries,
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
    eyebrow: "Jarwix · Newsletter",
    heading: "You're subscribed to Jarwix updates.",
    intro:
      "Thanks for joining. We share actionable digital marketing, SEO, web engineering, and AI automation insights—no spam.",
    footerNote: "Reply anytime if you'd like to discuss a project or ask a question.",
    siteUrl,
  });

  const teamTemplate = renderBrandEmail({
    eyebrow: "New Subscriber",
    heading: "Someone subscribed to the newsletter",
    intro: "A new visitor signed up from jarwix.com.",
    rows: [{ label: "Email", value: params.email }],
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
