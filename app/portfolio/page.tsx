import type { Metadata } from "next";
import PortfolioGrid from "./PortfolioGrid";
import PortfolioHeader from "./PortfolioHeader";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import AuditCTA from "../components/AuditCTA";
import { getPortfolioProjects, getSiteChrome, getSiteSection } from "@/lib/cms";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSiteSection("site.seo");
  return {
    title: seo.pages.portfolio.title,
    description: seo.pages.portfolio.description,
  };
}

export const revalidate = 60;

export default async function PortfolioPage() {
  const [projects, pageCopy, auditData, chrome] = await Promise.all([
    getPortfolioProjects(),
    getSiteSection("portfolio.page"),
    getSiteSection("home.audit"),
    getSiteChrome(),
  ]);

  return (
    <>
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
