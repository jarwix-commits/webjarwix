import {
  renderEmailBannerPng,
  renderEmailIconPng,
  type EmailAssetIconName,
} from "@/lib/email-assets";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") || "banner";

  if (type === "icon") {
    const iconName = (searchParams.get("name") || "checklist") as EmailAssetIconName;
    return renderEmailIconPng(iconName);
  }

  return renderEmailBannerPng({
    eyebrow: searchParams.get("eyebrow") || "JARWIX",
    title: searchParams.get("title") || "BUILT FOR DIGITAL GROWTH",
    tag: searchParams.get("tag") || undefined,
  });
}
