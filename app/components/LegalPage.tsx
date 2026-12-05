import Navbar from "./Navbar";
import Footer from "./Footer";
import { JsonLdScript } from "./SeoMarkup";
import {
  buildBreadcrumbJsonLd,
  buildWebPageJsonLd,
  getSeoOverride,
  getSiteChrome,
  getSiteSection,
  resolveBreadcrumbTrail,
} from "@/lib/cms";
import type { SiteSectionMap } from "@/lib/cms-schemas";

const LEGAL_PATH_MAP: Record<
  "legal.privacy" | "legal.terms" | "legal.cookies",
  string
> = {
  "legal.privacy": "/privacy",
  "legal.terms": "/terms",
  "legal.cookies": "/cookies",
};

export async function LegalPage({
  sectionKey,
}: {
  sectionKey: "legal.privacy" | "legal.terms" | "legal.cookies";
}) {
  const routePath = LEGAL_PATH_MAP[sectionKey];
  const [data, chrome, seoOverride] = await Promise.all([
    getSiteSection(sectionKey),
    getSiteChrome(),
    getSeoOverride(routePath),
  ]);

  const legal: SiteSectionMap["legal.privacy"] = data;
  const trail = await resolveBreadcrumbTrail({
    path: routePath,
    currentLabel: legal.title,
    seoOverride,
  });

  return (
    <>
      <JsonLdScript
        data={[
          buildWebPageJsonLd({
            path: routePath,
            name: legal.title,
            description: legal.intro,
            defaultType: "WebPage",
            override: seoOverride,
          }),
          buildBreadcrumbJsonLd(trail),
        ]}
      />
      <Navbar data={chrome.nav} />
      <main className="min-h-screen bg-[#050505] pt-36 pb-24 px-4 sm:px-6 md:px-8 lg:px-12">
        <div className="max-w-3xl mx-auto">
          <p
            className="text-[10px] tracking-[0.22em] uppercase font-semibold mb-4"
            style={{ color: "#FF5A1F" }}
          >
            {legal.eyebrow}
          </p>
          <h1
            className="text-4xl sm:text-5xl md:text-6xl leading-[0.95] mb-4"
            style={{ fontFamily: '"Hanson Bold", serif', color: "#FFF5F0" }}
          >
            {legal.title}
          </h1>
          <p
            className="text-xs mb-10"
            style={{ color: "rgba(255,245,240,0.4)" }}
          >
            Last updated: {legal.lastUpdated}
          </p>
          <p
            className="text-sm sm:text-base leading-relaxed mb-12"
            style={{ color: "rgba(255,245,240,0.72)" }}
          >
            {legal.intro}
          </p>

          <div className="space-y-8">
            {legal.sections.map((section) => (
              <section
                key={section.heading}
                className="pt-8"
                style={{ borderTop: "1px solid rgba(255,245,240,0.08)" }}
              >
                <h2
                  className="text-base sm:text-lg uppercase mb-3"
                  style={{
                    fontFamily: '"Hanson Bold", serif',
                    color: "#FFF5F0",
                  }}
                >
                  {section.heading}
                </h2>
                <p
                  className="text-sm sm:text-base leading-relaxed"
                  style={{ color: "rgba(255,245,240,0.6)" }}
                >
                  {section.body}
                </p>
              </section>
            ))}
          </div>
        </div>
      </main>
      <Footer
        data={chrome.footer}
        serviceLinks={chrome.serviceLinks}
      />
    </>
  );
}
