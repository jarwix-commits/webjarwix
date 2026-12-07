import { renderEmailIconPng, type EmailAssetIconName } from "@/lib/email-assets";

export const runtime = "nodejs";
export const revalidate = 86400;

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ name: string }> }
) {
  const { name } = await params;
  const cleanName = name.replace(/\.png$/i, "") as EmailAssetIconName;
  return renderEmailIconPng(cleanName);
}
