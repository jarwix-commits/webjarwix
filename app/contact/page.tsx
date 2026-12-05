import type { Metadata } from "next";
import Contact from "../components/Contact";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { getSiteChrome, getSiteSection } from "@/lib/cms";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSiteSection("site.seo");
  return {
    title: seo.pages.contact.title,
    description: seo.pages.contact.description,
  };
}

export default async function ContactPage() {
  const [contactData, chrome] = await Promise.all([
    getSiteSection("home.contact"),
    getSiteChrome(),
  ]);

  return (
    <main className="bg-black min-h-screen flex flex-col">
      <Navbar data={chrome.nav} />
      <div className="flex-grow flex flex-col justify-center pt-20">
        <Contact data={contactData} />
      </div>
      <Footer
        data={chrome.footer}
        serviceLinks={chrome.serviceLinks}
      />
    </main>
  );
}
