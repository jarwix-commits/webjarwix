import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import LenisProvider from "./components/LenisProvider";
import Loader from "./components/Loader";
import { MotionProvider } from "./components/MotionProvider";
import { getSiteSection } from "@/lib/cms";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSiteSection("site.seo");
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://jarwix.com"),
    title: seo.defaultTitle,
    description: seo.defaultDescription,
    openGraph: {
      title: `${seo.siteName} — ${seo.ogHeadline}`,
      description: seo.defaultDescription,
      type: "website",
    },
    icons: {
      icon: [
        { url: "/favicon/favicon-32x32.png", sizes: "32x32", type: "image/png" },
        { url: "/favicon/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      ],
      shortcut: "/favicon/favicon.ico",
      apple: "/favicon/apple-touch-icon.png",
    },
    manifest: "/favicon/site.webmanifest",
  };
}

function resolveActiveAnnouncement(
  announcement: Awaited<ReturnType<typeof getSiteSection<"site.announcement">>>
) {
  if (!announcement.enabled) return null;
  const now = Date.now();
  if (announcement.startsAt) {
    const startMs = Date.parse(announcement.startsAt);
    if (!Number.isNaN(startMs) && now < startMs) return null;
  }
  if (announcement.endsAt) {
    const endMs = Date.parse(announcement.endsAt);
    if (!Number.isNaN(endMs) && now > endMs) return null;
  }
  return announcement;
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [seo, theme, rawAnnouncement] = await Promise.all([
    getSiteSection("site.seo"),
    getSiteSection("site.theme"),
    getSiteSection("site.announcement"),
  ]);
  const gtmId = seo.gtmId?.trim();
  const activeAnnouncement = resolveActiveAnnouncement(rawAnnouncement);

  const themeVars = {
    "--jarwix-primary": theme.accentColor,
    "--jarwix-bg": theme.backgroundColor,
    "--jarwix-surface": theme.surfaceColor,
    "--jarwix-text": theme.textColor,
    "--jarwix-container": `${theme.maxWidthPx / 16}rem`,
    "--jarwix-heading-transform": theme.displayHeadingUppercase ? "uppercase" : "none",
  } as React.CSSProperties;

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      style={themeVars}
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Quicksand:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <MotionProvider announcement={activeAnnouncement}>
          <Loader
            show={theme.showLoader}
            tagline={theme.loaderTagline}
            backgroundColor={theme.backgroundColor}
            accentColor={theme.accentColor}
          />
          <LenisProvider>{children}</LenisProvider>
        </MotionProvider>
          {gtmId && (
            <>
              <Script
                id="gtm-script"
                src={`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`}
                strategy="afterInteractive"
              />
              <Script id="gtag-init" strategy="afterInteractive">
                {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
              `}
              </Script>
            </>
          )}
          <Script
            id="jarwix-chat-widget"
            src="https://jarwix-copilot.wasmer.app/widget/chat-widget.js"
            data-brand="jarwix"
            strategy="afterInteractive"
            defer
          />
        </body>
      </html>
    );
  }
