import type { Metadata } from "next";
import type { ReactNode } from "react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Ticker from "./components/Ticker";
import BentoGallery from "./components/BentoGallery";
import HorizontalScrollText from "./components/HorizontalScrollText";
import Services from "./components/Services";
import WorkGallery from "./components/WorkGallery";
import About from "./components/About";
import Process from "./components/Process";
import ParticleVortex from "./components/ParticleVortex";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import { JsonLdScript } from "./components/SeoMarkup";
import {
  buildOrganizationAndWebsiteJsonLd,
  buildRouteMetadata,
  getSiteChrome,
  getSiteSection,
} from "@/lib/cms";
import type { HomeSectionId } from "@/lib/cms-schemas";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSiteSection("site.seo");
  return buildRouteMetadata({
    path: "/",
    fallbackTitle: seo.defaultTitle,
    fallbackDescription: seo.defaultDescription,
    badge: seo.siteName,
  });
}

export default async function Home() {
  const [
    layout,
    hero,
    ticker,
    bento,
    statement,
    servicesSection,
    workData,
    about,
    process,
    audit,
    contact,
    seo,
    chrome,
  ] = await Promise.all([
    getSiteSection("home.layout"),
    getSiteSection("home.hero"),
    getSiteSection("home.ticker"),
    getSiteSection("home.bento"),
    getSiteSection("home.statement"),
    getSiteSection("home.services"),
    getSiteSection("home.work"),
    getSiteSection("home.about"),
    getSiteSection("home.process"),
    getSiteSection("home.audit"),
    getSiteSection("home.contact"),
    getSiteSection("site.seo"),
    getSiteChrome(),
  ]);

  const { services, serviceLinks, nav, footer } = chrome;

  const sectionRenderers: Record<HomeSectionId, ReactNode> = {
    hero: <Hero key="hero" data={hero} />,
    work: <WorkGallery key="work" data={workData} />,
    ticker: <Ticker key="ticker" items={ticker.items} speed={ticker.speed} />,
    bento: <BentoGallery key="bento" data={bento} />,
    statement: <HorizontalScrollText key="statement" data={statement} />,
    services: <Services key="services" section={servicesSection} services={services} />,
    about: <About key="about" data={about} />,
    process: <Process key="process" data={process} />,
    audit: <ParticleVortex key="audit" data={audit} />,
    contact: <Contact key="contact" data={contact} />,
  };

  return (
    <>
      <JsonLdScript
        data={buildOrganizationAndWebsiteJsonLd({ seo, nav, footer })}
      />
      <Navbar data={nav} />
      <main>
        {layout.sections
          .filter((entry) => entry.visible)
          .map((entry) => sectionRenderers[entry.id])}
      </main>
      <Footer data={footer} serviceLinks={serviceLinks} />
    </>
  );
}
