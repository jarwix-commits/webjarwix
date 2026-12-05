import type { Metadata } from "next";
import PortfolioGrid from "./PortfolioGrid";
import PortfolioHeader from "./PortfolioHeader";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import AuditCTA from "../components/AuditCTA";
import { JsonLdScript } from "../components/SeoMarkup";
import {
  buildBreadcrumbJsonLd,
  buildRouteMetadata,
  buildWebPageJsonLd,
  getPortfolioProjects,
  getSeoOverride,
  getSiteChrome,
  getSiteSection,
  resolveBreadcrumbTrail,
} from "@/lib/cms";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSiteSection("site.seo");
  return buildRouteMetadata({
    path: "/portfolio",
    fallbackTitle: seo.pages.portfolio.title,
    fallbackDescription: seo.pages.portfolio.description,
    badge: "Portfolio",
  });
}

export const revalidate = 60;

export default async function PortfolioPage() {
  const [projects, pageCopy, auditData, chrome, seo, seoOverride] =
    await Promise.all([
      getPortfolioProjects(),
      getSiteSection("portfolio.page"),
      getSiteSection("home.audit"),
      getSiteChrome(),
      getSiteSection("site.seo"),
      getSeoOverride("/portfolio"),
    ]);
  const trail = await resolveBreadcrumbTrail({
    path: "/portfolio",
    currentLabel: "Portfolio",
    seoOverride,
  });

  return (
    <>
      <JsonLdScript
        data={[
          buildWebPageJsonLd({
            path: "/portfolio",
            name: seo.pages.portfolio.title,
            description: seo.pages.portfolio.description,
            defaultType: "CollectionPage",
            override: seoOverride,
          }),
          buildBreadcrumbJsonLd(trail),
        ]}
      />
      <Navbar data={chrome.nav} />
      <main className="min-h-screen bg-[#050505] pt-32 pb-24 px-4 sm:px-6 md:px-8 lg:px-12">
        <div className="max-w-site mx-auto w-full">
          <PortfolioHeader data={pageCopy} />

          {projects.length > 0 ? (
            <PortfolioGrid projects={projects} />
          ) : (
            <div className="text-center py-20">
              <p style={{ color: "rgba(255,245,240,0.4)" }}>
                {pageCopy.emptyMessage}
              </p>
            </div>
          )}
        </div>
      </main>

      <AuditCTA data={auditData} />

      <Footer
        data={chrome.footer}
        serviceLinks={chrome.serviceLinks}
      />
    </>
  );
}
