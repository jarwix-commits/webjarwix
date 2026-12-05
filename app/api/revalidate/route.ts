import { revalidatePath } from "next/cache";
import { guardMcpRequest } from "@/lib/mcp/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Protected webhook endpoint for on-demand ISR path invalidation. */
export async function POST(req: Request) {
  const auth = guardMcpRequest(req, "revalidate");
  if (!auth.ok) {
    return Response.json({ error: auth.message }, { status: auth.status });
  }

  try {
    const body = (await req.json().catch(() => ({}))) as { paths?: unknown };
    const paths = Array.isArray(body.paths)
      ? body.paths.filter((p): p is string => typeof p === "string" && p.startsWith("/"))
      : ["/", "/portfolio", "/services", "/about", "/blog"];

    for (const p of paths) {
      revalidatePath(p);
    }

    return Response.json({ revalidated: true, paths, now: Date.now() });
  } catch (err) {
    console.error("[api/revalidate]", err);
    return Response.json({ error: "Failed to revalidate." }, { status: 500 });
  }
}
