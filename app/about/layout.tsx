import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import type { Metadata } from "next";
import { getSiteChrome, getSiteSection } from "@/lib/cms";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSiteSection("site.seo");
  return {
    title: seo.pages.about.title,
    description: seo.pages.about.description,
  };
}

export default async function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const chrome = await getSiteChrome();

  return (
    <>
      <Navbar data={chrome.nav} />
      <main>{children}</main>
      <Footer
        data={chrome.footer}
        serviceLinks={chrome.serviceLinks}
      />
    </>
  );
}
