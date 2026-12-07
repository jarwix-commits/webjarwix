import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { sendCustomFormEmails, type EmailFieldRow } from "@/lib/email";
import { CustomPageSchema, PageBlockSchema } from "@/lib/cms-schemas";
import { getClientIp, rateLimit } from "@/lib/rate-limit";

const SubmitFormBodySchema = z.object({
  pageSlug: z.string().trim().min(1).max(160),
  formTitle: z.string().trim().max(120).optional().nullable(),
  values: z.record(z.string().max(60), z.union([z.string().max(4000), z.boolean()])),
});

/** Saves custom multi-field CustomPage form submissions validated against that page's declared fields. */
export async function POST(req: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  }

  const ip = getClientIp(req);
  const { success } = rateLimit(`forms:${ip}`, {
    windowMs: 15 * 60 * 1000,
    maxRequests: 10,
  });

  if (!success) {
    return NextResponse.json(
      { error: "Too many submissions. Please try again later." },
      { status: 429 }
    );
  }

  try {
    const rawBody = await req.json().catch(() => null);
    const parsedBody = SubmitFormBodySchema.safeParse(rawBody);
    if (!parsedBody.success) {
      return NextResponse.json(
        { error: parsedBody.error.issues[0]?.message || "Invalid form submission." },
        { status: 400 }
      );
    }

    const cleanSlug = parsedBody.data.pageSlug.replace(/^\/+|\/+$/g, "");
    const page = await prisma.customPage.findFirst({
      where: {
        slug: cleanSlug,
        status: "PUBLISHED",
        OR: [{ publishedAt: null }, { publishedAt: { lte: new Date() } }],
      },
    });

    if (!page) {
      return NextResponse.json({ error: "Form page not found." }, { status: 404 });
    }

    const parsedSections = CustomPageSchema.shape.sections.safeParse(page.sections);
    const blocks = parsedSections.success
      ? parsedSections.data
      : Array.isArray(page.sections)
        ? page.sections
            .map((b) => PageBlockSchema.safeParse(b))
            .filter((r) => r.success)
            .map((r) => r.data)
        : [];

    const customFormBlocks = blocks.filter(
      (b): b is Extract<typeof b, { type: "form" }> =>
        b.type === "form" && b.variant === "custom" && Array.isArray(b.fields)
    );

    const matchingBlock =
      customFormBlocks.find(
        (b) => (b.formTitle || b.title || null) === (parsedBody.data.formTitle ?? null)
      ) ?? customFormBlocks[0];

    if (!matchingBlock || !matchingBlock.fields || matchingBlock.fields.length === 0) {
      return NextResponse.json(
        { error: "Custom form configuration not found on this page." },
        { status: 400 }
      );
    }

    const sanitizedData: Record<string, string | boolean> = {};
    for (const field of matchingBlock.fields) {
      const rawVal = parsedBody.data.values[field.name];
      if (field.type === "checkbox") {
        const checked = rawVal === true || rawVal === "true";
        if (field.required && !checked) {
          return NextResponse.json(
            { error: `Please confirm "${field.label}".` },
            { status: 400 }
          );
        }
        sanitizedData[field.name] = checked;
        continue;
      }

      const strVal = typeof rawVal === "string" ? rawVal.trim() : "";
      if (field.required && !strVal) {
        return NextResponse.json(
          { error: `"${field.label}" is required.` },
          { status: 400 }
        );
      }

      if (strVal && field.type === "email") {
        if (!z.string().email().safeParse(strVal).success) {
          return NextResponse.json(
            { error: `Please enter a valid email for "${field.label}".` },
            { status: 400 }
          );
        }
      }

      if (strVal && field.type === "url") {
        try {
          const u = new URL(strVal);
          if (u.protocol !== "https:" && u.protocol !== "http:") {
            return NextResponse.json(
              { error: `"${field.label}" must start with http:// or https://.` },
              { status: 400 }
            );
          }
        } catch {
          return NextResponse.json(
            { error: `Please enter a valid URL for "${field.label}".` },
            { status: 400 }
          );
        }
      }

      if (strVal && field.type === "select" && field.options?.length) {
        if (!field.options.includes(strVal)) {
          return NextResponse.json(
            { error: `Invalid choice for "${field.label}".` },
            { status: 400 }
          );
        }
      }

      if (strVal) {
        sanitizedData[field.name] = strVal;
      }
    }

    const created = await prisma.formSubmission.create({
      data: {
        pageSlug: page.slug,
        formTitle: matchingBlock.formTitle || matchingBlock.title || null,
        data: sanitizedData,
      },
    });

    let visitorEmail: string | null = null;
    let visitorName: string | null = null;
    const emailRows: EmailFieldRow[] = [];

    for (const field of matchingBlock.fields) {
      const val = sanitizedData[field.name];
      if (val === undefined) continue;
      const formattedVal = typeof val === "boolean" ? (val ? "Yes" : "No") : val;
      emailRows.push({ label: field.label, value: formattedVal });

      if (typeof val === "string") {
        if (
          !visitorEmail &&
          (field.type === "email" || field.name.toLowerCase().includes("email")) &&
          z.string().email().safeParse(val).success
        ) {
          visitorEmail = val;
        }
        if (
          !visitorName &&
          (field.name.toLowerCase() === "name" ||
            field.name.toLowerCase().includes("fullname") ||
            field.name.toLowerCase().includes("first"))
        ) {
          visitorName = val;
        }
      }
    }

    await sendCustomFormEmails({
      id: created.id,
      pageSlug: page.slug,
      formTitle: matchingBlock.formTitle || matchingBlock.title || null,
      visitorEmail,
      visitorName,
      entries: emailRows,
    });

    return NextResponse.json({ success: true, id: created.id }, { status: 201 });
  } catch (err) {
    console.error("[forms/POST]", err);
    return NextResponse.json(
      { error: "Failed to submit form. Please try again." },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({ error: "Method not allowed." }, { status: 405 });
}
