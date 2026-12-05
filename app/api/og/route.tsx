import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getSiteSection } from "@/lib/cms";

export const runtime = "nodejs";
export const revalidate = 300;

/** Dynamic parameterized 1200x630 OpenGraph banner for individual pages, posts, and products. */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const [seo, theme] = await Promise.all([
    getSiteSection("site.seo"),
    getSiteSection("site.theme"),
  ]);

  const title = (searchParams.get("title") || seo.ogHeadline).trim().slice(0, 120);
  const subtitle = (searchParams.get("subtitle") || seo.ogTagline).trim().slice(0, 180);
  const badge = (searchParams.get("badge") || "").trim().slice(0, 48);

  const fontData = await readFile(join(process.cwd(), "public/Hanson-Bold.ttf"));

  const relativeLogoPath = seo.ogLogoPath.startsWith("/")
    ? seo.ogLogoPath.replace(/^\/+/, "")
    : "logo.png";
  let logoBase64: string;
  try {
    logoBase64 = await readFile(join(process.cwd(), "public", relativeLogoPath), "base64");
  } catch {
    logoBase64 = await readFile(join(process.cwd(), "public/logo.png"), "base64");
  }
  const logoSrc = `data:image/png;base64,${logoBase64}`;

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: `linear-gradient(135deg, ${theme.backgroundColor} 0%, ${theme.surfaceColor} 100%)`,
          color: theme.textColor,
          position: "relative",
          padding: "48px 80px",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: `radial-gradient(circle at 50% -15%, ${theme.accentColor}38 0%, transparent 70%)`,
          }}
        />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: badge ? "28px" : "42px",
          }}
        >
          <img src={logoSrc} alt={seo.siteName} style={{ width: 320, height: 62 }} />
        </div>

        {badge && (
          <div
            style={{
              display: "flex",
              padding: "8px 20px",
              borderRadius: "999px",
              background: `${theme.accentColor}26`,
              border: `1px solid ${theme.accentColor}66`,
              color: theme.accentColor,
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: "2px",
              textTransform: "uppercase",
              marginBottom: "22px",
            }}
          >
            {badge}
          </div>
        )}

        <div
          style={{
            fontFamily: '"Hanson Bold"',
            fontSize: title.length > 52 ? 40 : 50,
            textAlign: "center",
            lineHeight: 1.15,
            letterSpacing: "-0.8px",
            maxWidth: "1020px",
          }}
        >
          {title}
        </div>

        <div
          style={{
            marginTop: "28px",
            fontSize: 22,
            color: "rgba(255,245,240,0.68)",
            textAlign: "center",
            maxWidth: "880px",
            lineHeight: 1.4,
          }}
        >
          {subtitle}
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        {
          name: "Hanson Bold",
          data: fontData,
          style: "normal",
        },
      ],
    }
  );
}
