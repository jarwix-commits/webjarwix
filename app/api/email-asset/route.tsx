import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const runtime = "nodejs";
export const revalidate = 86400;

export type EmailAssetIconName =
  | "user"
  | "mail"
  | "building"
  | "phone"
  | "globe"
  | "chart"
  | "target"
  | "bolt"
  | "message"
  | "tag"
  | "check"
  | "clock"
  | "sparkles"
  | "checklist";

function renderIconSvg(name: EmailAssetIconName) {
  const common = {
    width: "24",
    height: "24",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "#FF5A1F",
    strokeWidth: "2",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  switch (name) {
    case "user":
      return (
        <svg {...common}>
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      );
    case "mail":
      return (
        <svg {...common}>
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
      );
    case "building":
      return (
        <svg {...common}>
          <rect x="4" y="2" width="16" height="20" rx="2" />
          <path d="M9 22v-4h6v4" />
          <path d="M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01" />
        </svg>
      );
    case "phone":
      return (
        <svg {...common}>
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
        </svg>
      );
    case "globe":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="10" />
          <path d="M2 12h20" />
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
      );
    case "chart":
      return (
        <svg {...common}>
          <path d="M3 3v18h18" />
          <path d="m19 9-5 5-4-4-3 3" />
        </svg>
      );
    case "target":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="10" />
          <circle cx="12" cy="12" r="6" />
          <circle cx="12" cy="12" r="2" />
        </svg>
      );
    case "bolt":
      return (
        <svg {...common}>
          <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />
        </svg>
      );
    case "message":
      return (
        <svg {...common}>
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      );
    case "tag":
      return (
        <svg {...common}>
          <path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" />
          <circle cx="7.5" cy="7.5" r="1.5" />
        </svg>
      );
    case "check":
      return (
        <svg {...common}>
          <path d="M20 6 9 17l-5-5" />
        </svg>
      );
    case "clock":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="10" />
          <path d="M12 6v6l4 2" />
        </svg>
      );
    case "sparkles":
      return (
        <svg {...common}>
          <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z" />
        </svg>
      );
    case "checklist":
    default:
      return (
        <svg {...common}>
          <path d="M9 6h11M9 12h11M9 18h11" />
          <path d="M4 6h.01M4 12h.01M4 18h.01" />
        </svg>
      );
  }
}

/** Generates cached Retina PNG brand banners and field icons for Jarwix transactional emails. */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") || "banner";

  if (type === "icon") {
    const iconName = (searchParams.get("name") || "checklist") as EmailAssetIconName;
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "14px",
            background: "rgba(255,90,31,0.14)",
            border: "1.5px solid rgba(255,90,31,0.42)",
          }}
        >
          {renderIconSvg(iconName)}
        </div>
      ),
      {
        width: 48,
        height: 48,
        headers: {
          "Cache-Control": "public, max-age=86400, s-maxage=86400",
        },
      }
    );
  }

  const eyebrow = (searchParams.get("eyebrow") || "JARWIX").trim().slice(0, 48).toUpperCase();
  const title = (searchParams.get("title") || "BUILT FOR DIGITAL GROWTH")
    .trim()
    .slice(0, 64)
    .toUpperCase();
  const tag = (searchParams.get("tag") || "DIGITAL MARKETING · WEB & SEO · AI AUTOMATION")
    .trim()
    .slice(0, 72)
    .toUpperCase();

  const [fontData, sphereBase64] = await Promise.all([
    readFile(join(process.cwd(), "public/Hanson-Bold.ttf")),
    readFile(join(process.cwd(), "public/email/jarwix-sphere.png"), "base64"),
  ]);
  const sphereSrc = `data:image/png;base64,${sphereBase64}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "linear-gradient(125deg, #050505 0%, #0E0E0E 65%, #160A05 100%)",
          color: "#FFF5F0",
          overflow: "hidden",
        }}
      >
        {/* Subtle ember radial glow */}
        <div
          style={{
            position: "absolute",
            top: "-80px",
            right: "-40px",
            width: "520px",
            height: "520px",
            background:
              "radial-gradient(circle, rgba(255,90,31,0.34) 0%, rgba(255,90,31,0.06) 50%, transparent 72%)",
          }}
        />

        {/* Subtle website hairline grid (deterministic in Satori) */}
        {[120, 240, 360, 480, 600, 720, 840, 960, 1080].map((x) => (
          <div
            key={`gx-${x}`}
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: `${x}px`,
              width: "1px",
              background: "rgba(255,90,31,0.06)",
            }}
          />
        ))}
        {[95, 190, 285].map((y) => (
          <div
            key={`gy-${y}`}
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: `${y}px`,
              height: "1px",
              background: "rgba(255,90,31,0.06)",
            }}
          />
        ))}

        {/* Website 3D data-sphere imagery on the right */}
        <div
          style={{
            position: "absolute",
            right: "18px",
            top: "14px",
            width: "352px",
            height: "352px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <img
            src={sphereSrc}
            alt="Jarwix"
            width={352}
            height={352}
            style={{ width: 352, height: 352, borderRadius: "999px" }}
          />
        </div>

        {/* Left scrim for sharp headline contrast */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            bottom: 0,
            width: "820px",
            background:
              "linear-gradient(90deg, rgba(5,5,5,0.96) 0%, rgba(5,5,5,0.88) 72%, rgba(5,5,5,0) 100%)",
          }}
        />

        {/* Content */}
        <div
          style={{
            position: "relative",
            zIndex: 2,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "44px 54px",
            width: "760px",
            height: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              alignSelf: "flex-start",
              padding: "7px 16px",
              borderRadius: "999px",
              background: "rgba(255,90,31,0.14)",
              border: "1px solid rgba(255,90,31,0.45)",
              color: "#FF5A1F",
              fontSize: 15,
              fontWeight: 700,
              letterSpacing: "2.6px",
              marginBottom: "22px",
            }}
          >
            {eyebrow}
          </div>

          <div
            style={{
              fontFamily: '"Hanson Bold"',
              fontSize: title.length > 26 ? 38 : 46,
              lineHeight: 1.05,
              color: "#FFF5F0",
              letterSpacing: "-0.5px",
              marginBottom: "22px",
            }}
          >
            {title}
          </div>

          <div style={{ display: "flex", alignItems: "center" }}>
            <div
              style={{
                width: "36px",
                height: "3px",
                background: "#FF5A1F",
                marginRight: "14px",
                borderRadius: "2px",
              }}
            />
            <div
              style={{
                fontSize: 14,
                letterSpacing: "2px",
                color: "rgba(255,245,240,0.62)",
                fontWeight: 600,
              }}
            >
              {tag}
            </div>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 380,
      fonts: [
        {
          name: "Hanson Bold",
          data: fontData,
          weight: 700,
          style: "normal",
        },
      ],
      headers: {
        "Cache-Control": "public, max-age=86400, s-maxage=86400",
      },
    }
  );
}
