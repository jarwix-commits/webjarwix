import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sendContactEmails } from "@/lib/email";
import { verifyHcaptchaToken } from "@/lib/hcaptcha";
import { getClientIp, rateLimit } from "@/lib/rate-limit";

const ContactBodySchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(120, "Name is too long."),
  email: z.string().trim().toLowerCase().email("Invalid email address.").max(254),
  phone: z.string().trim().max(40, "Phone number is too long.").optional().nullable(),
  subject: z.string().trim().min(1, "Subject is required.").max(200, "Subject is too long."),
  message: z.string().trim().min(1, "Message is required.").max(4000, "Message is too long."),
  captchaToken: z.string().optional().nullable(),
});

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const { success } = rateLimit(`contact:${ip}`, { windowMs: 15 * 60 * 1000, maxRequests: 5 });

  if (!success) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429 }
    );
  }

  try {
    const rawBody = await req.json().catch(() => null);
    const parsed = ContactBodySchema.safeParse(rawBody);
    if (!parsed.success) {
      const msg = parsed.error.issues[0]?.message || "Name, email, subject and message are required.";
      return NextResponse.json({ error: msg }, { status: 400 });
    }

    const { name, email, phone, subject, message, captchaToken } = parsed.data;
    const captchaCheck = await verifyHcaptchaToken({
      token: captchaToken,
      remoteIp: ip,
    });
    if (!captchaCheck.success) {
      return NextResponse.json(
        { error: captchaCheck.error || "Security verification failed." },
        { status: 400 }
      );
    }

    const lead = await prisma.lead.create({
      data: { name, email, phone: phone || null, subject, message },
    });

    await sendContactEmails({
      id: lead.id,
      name,
      email,
      phone: phone || null,
      subject,
      message,
    });

    return NextResponse.json({ success: true, id: lead.id }, { status: 201 });
  } catch (err) {
    console.error("[contact/POST]", err);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({ error: "Method not allowed." }, { status: 405 });
}
