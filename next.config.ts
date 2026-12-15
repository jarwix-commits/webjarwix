import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

const CHAT_WIDGET_ORIGIN = "https://jarwix-copilot.wasmer.app";
const CHAT_WIDGET_WS_ORIGIN = "wss://jarwix-copilot.wasmer.app";

const cspDirectives = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://*.googletagmanager.com https://*.google-analytics.com https://hcaptcha.com https://*.hcaptcha.com ${CHAT_WIDGET_ORIGIN}`,
  `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://hcaptcha.com https://*.hcaptcha.com ${CHAT_WIDGET_ORIGIN}`,
  `font-src 'self' https://fonts.gstatic.com ${CHAT_WIDGET_ORIGIN} data:`,
  "img-src 'self' data: blob: https:",
  "media-src 'self' https://d8j0ntlcm91z4.cloudfront.net https:",
  `connect-src 'self' https://*.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com https://hcaptcha.com https://*.hcaptcha.com ${CHAT_WIDGET_ORIGIN} ${CHAT_WIDGET_WS_ORIGIN}${isDev ? " ws: wss:" : ""}`,
  `frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com https://calendly.com https://cal.com https://app.cal.com https://tally.so https://form.typeform.com https://hcaptcha.com https://*.hcaptcha.com ${CHAT_WIDGET_ORIGIN}`,
  "frame-ancestors 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: cspDirectives },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  ...(!isDev
    ? [
        {
          key: "Strict-Transport-Security",
          value: "max-age=63072000; includeSubDomains; preload",
        },
      ]
    : []),
];

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.137.1"],
  outputFileTracingIncludes: {
    "/api/mcp": [
      "./public/generated_image/webp/**",
      "./public/jarwix_info.md",
      "./public/logo.svg",
      "./public/logo.png",
    ],
    "/api/og": ["./public/Hanson-Bold.ttf", "./public/logo.png"],
    "/api/email-asset": [
      "./public/Hanson-Bold.ttf",
      "./public/logo.png",
      "./public/email/jarwix-sphere.png",
    ],
    "/api/email-asset/banner/[variant]": [
      "./public/Hanson-Bold.ttf",
      "./public/logo.png",
      "./public/email/jarwix-sphere.png",
    ],
    "/opengraph-image": ["./public/Hanson-Bold.ttf", "./public/logo.png"],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
      {
        source: "/Hanson-Bold.ttf",
        headers: [{ key: "Access-Control-Allow-Origin", value: "*" }],
      },
      {
        source: "/logo.png",
        headers: [{ key: "Access-Control-Allow-Origin", value: "*" }],
      },
      {
        source: "/email/:path*",
        headers: [{ key: "Access-Control-Allow-Origin", value: "*" }],
      },
    ];
  },
};

export default nextConfig;
