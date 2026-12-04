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
import { getServices, getSiteSection } from "@/lib/cms";

export const revalidate = 60;

export default async function Home() {
  const [
    hero,
    ticker,
    bento,
    statement,
    servicesSection,
    services,
    about,
    process,
    audit,
    contact,
    footer,
  ] = await Promise.all([
    getSiteSection("home.hero"),
    getSiteSection("home.ticker"),
    getSiteSection("home.bento"),
    getSiteSection("home.statement"),
    getSiteSection("home.services"),
    getServices(),
    getSiteSection("home.about"),
    getSiteSection("home.process"),
    getSiteSection("home.audit"),
    getSiteSection("home.contact"),
    getSiteSection("site.footer"),
  ]);

  const serviceLinks = services.map((s) => ({
    label: s.title,
    href: `/services/${s.slug}`,
  }));

  return (
    <>
      <Navbar />
      <main>
        <Hero data={hero} />
        <Ticker items={ticker.items} speed={ticker.speed} />
        <BentoGallery data={bento} />
        <HorizontalScrollText data={statement} />
        <Services section={servicesSection} services={services} />
        <WorkGallery />
        <About data={about} />
        <Process data={process} />
        <ParticleVortex data={audit} />
        <Contact data={contact} />
      </main>
      <Footer data={footer} serviceLinks={serviceLinks} />
    </>
  );
}
