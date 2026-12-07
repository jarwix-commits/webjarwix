import {
  EMAIL_BANNER_PRESETS,
  renderEmailBannerPng,
  type EmailBannerVariant,
} from "@/lib/email-assets";

export const runtime = "nodejs";
export const revalidate = 86400;

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ variant: string }> }
) {
  const { variant } = await params;
  const key = variant.replace(/\.png$/i, "") as EmailBannerVariant;
  const preset = EMAIL_BANNER_PRESETS[key] ?? EMAIL_BANNER_PRESETS["contact-user"];
  return renderEmailBannerPng(preset);
}
