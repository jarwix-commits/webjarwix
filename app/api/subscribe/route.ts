import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sendSubscribeEmails } from "@/lib/email";
import { getClientIp, rateLimit } from "@/lib/rate-limit";

const SubscribeBodySchema = z.object({
  email: z.string().trim().toLowerCase().email("Invalid email address.").max(254),
});

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const { success } = rateLimit(`subscribe:${ip}`, { windowMs: 15 * 60 * 1000, maxRequests: 5 });

  if (!success) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429 }
    );
  }

  try {
    const rawBody = await req.json().catch(() => null);
    const parsed = SubscribeBodySchema.safeParse(rawBody);
    if (!parsed.success) {
      const msg = parsed.error.issues[0]?.message || "Email is required.";
      return NextResponse.json({ error: msg }, { status: 400 });
    }

    const { email } = parsed.data;
    const existing = await prisma.subscriber.findUnique({
      where: { email },
      select: { active: true },
    });

    await prisma.subscriber.upsert({
      where: { email },
      update: { active: true },
      create: { email },
    });

    if (!existing?.active) {
      await sendSubscribeEmails({ email });
    }

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (err) {
    console.error("[subscribe/POST]", err);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
