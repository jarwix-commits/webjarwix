import { NextResponse } from "next/server";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SAFE_RASTER_MIME_TYPES = new Set([
  "image/webp",
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/avif",
]);

/** Serves uploaded CMS raster images from PostgreSQL safely with immutable caching. */
export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Media storage unavailable." }, { status: 503 });
  }

  const { slug: rawSlug } = await context.params;
  const slug = rawSlug.trim();
  if (!/^[a-z0-9._-]+$/i.test(slug)) {
    return NextResponse.json({ error: "Invalid media slug." }, { status: 400 });
  }

  const asset = await prisma.mediaAsset.findUnique({ where: { slug } });
  if (!asset || !SAFE_RASTER_MIME_TYPES.has(asset.mimeType)) {
    return NextResponse.json({ error: "Media not found." }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(asset.data), {
    status: 200,
    headers: {
      "Content-Type": asset.mimeType,
      "Content-Length": String(asset.sizeBytes),
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
