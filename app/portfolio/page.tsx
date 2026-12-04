import type { Metadata } from "next";
import PortfolioGrid from "./PortfolioGrid";
import PortfolioHeader from "./PortfolioHeader";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import AuditCTA from "../components/AuditCTA";
import { getPortfolioProjects, getServices, getSiteSection } from "@/lib/cms";

export const metadata: Metadata = {
  title: "Portfolio — Jarwix",
  description: "View our recent growth campaigns, digital designs, and AI automations.",
};

export const revalidate = 60;

export default async function PortfolioPage() {
  const [projects, footerData, services] = await Promise.all([
    getPortfolioProjects(),
    getSiteSection("site.footer"),
    getServices(),
  ]);

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#050505] pt-32 pb-24 px-4 sm:px-8 md:px-12">
        <div className="max-w-7xl mx-auto">
          <PortfolioHeader />

          {projects.length > 0 ? (
            <PortfolioGrid projects={projects} />
          ) : (
            <div className="text-center py-20">
              <p style={{ color: "rgba(255,245,240,0.4)" }}>No projects found in the database.</p>
            </div>
          )}
        </div>
      </main>

      <AuditCTA />

      <Footer
        data={footerData}
        serviceLinks={services.map((s) => ({
          label: s.title,
          href: `/services/${s.slug}`,
        }))}
      />
    </>
  );
}
