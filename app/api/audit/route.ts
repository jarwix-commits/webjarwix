import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sendAuditRequestEmails } from "@/lib/email";
import { verifyHcaptchaToken } from "@/lib/hcaptcha";
import { getClientIp, rateLimit } from "@/lib/rate-limit";

const SafeWebsiteUrlField = z
  .string()
  .trim()
  .max(500, "Website URL is too long.")
  .refine((value) => {
    if (!value) return true;
    const lower = value.toLowerCase();
    return !lower.startsWith("javascript:") && !lower.startsWith("data:") && !lower.startsWith("vbscript:");
  }, "Invalid website URL.")
  .optional()
  .nullable();

const AuditBodySchema = z.object({
  email: z.string().trim().toLowerCase().email("Invalid email address.").max(254),
  name: z.string().trim().max(120).optional().nullable(),
  company: z.string().trim().max(160).optional().nullable(),
  phoneNumber: z.string().trim().max(40).optional().nullable(),
  websiteUrl: SafeWebsiteUrlField,
  revenue: z.string().trim().max(80).optional().nullable(),
  primaryGoal: z.string().trim().max(500).optional().nullable(),
  biggestChallenge: z.string().trim().max(3000).optional().nullable(),
  captchaToken: z.string().optional().nullable(),
});

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const { success } = rateLimit(`audit:${ip}`, { windowMs: 15 * 60 * 1000, maxRequests: 5 });

  if (!success) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429 }
    );
  }

  try {
    const rawBody = await req.json().catch(() => null);
    const parsed = AuditBodySchema.safeParse(rawBody);
    if (!parsed.success) {
      const msg = parsed.error.issues[0]?.message || "Invalid request payload.";
      return NextResponse.json({ error: msg }, { status: 400 });
    }

    const d = parsed.data;
    const captchaCheck = await verifyHcaptchaToken({
      token: d.captchaToken,
      remoteIp: ip,
    });
    if (!captchaCheck.success) {
      return NextResponse.json(
        { error: captchaCheck.error || "Security verification failed." },
        { status: 400 }
      );
    }

    const audit = await prisma.auditRequest.create({
      data: {
        email: d.email,
        name: d.name || null,
        company: d.company || null,
        phoneNumber: d.phoneNumber || null,
        websiteUrl: d.websiteUrl || null,
        revenue: d.revenue || null,
        primaryGoal: d.primaryGoal || null,
        biggestChallenge: d.biggestChallenge || null,
      },
    });

    await sendAuditRequestEmails({
      id: audit.id,
      email: d.email,
      name: d.name || null,
      company: d.company || null,
      phoneNumber: d.phoneNumber || null,
      websiteUrl: d.websiteUrl || null,
      revenue: d.revenue || null,
      primaryGoal: d.primaryGoal || null,
      biggestChallenge: d.biggestChallenge || null,
    });

    return NextResponse.json({ success: true, id: audit.id }, { status: 201 });
  } catch (err) {
    console.error("[audit/POST]", err);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({ error: "Method not allowed." }, { status: 405 });
}
