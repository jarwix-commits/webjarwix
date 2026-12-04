import type { Metadata } from "next";
import Contact from "../components/Contact";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { getServices, getSiteSection } from "@/lib/cms";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Contact — Jarwix",
  description: "Get in touch with Jarwix to build your growth engine.",
};

export default async function ContactPage() {
  const [contactData, footerData, services] = await Promise.all([
    getSiteSection("home.contact"),
    getSiteSection("site.footer"),
    getServices(),
  ]);

  return (
    <main className="bg-black min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-grow flex flex-col justify-center pt-20">
        <Contact data={contactData} />
      </div>
      <Footer
        data={footerData}
        serviceLinks={services.map((s) => ({
          label: s.title,
          href: `/services/${s.slug}`,
        }))}
      />
    </main>
  );
}
