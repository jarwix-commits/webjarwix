import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import type { Metadata } from "next";
import { buildRouteMetadata, getSiteChrome, getSiteSection } from "@/lib/cms";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSiteSection("site.seo");
  return buildRouteMetadata({
    path: "/about",
    fallbackTitle: seo.pages.about.title,
    fallbackDescription: seo.pages.about.description,
    badge: "About",
  });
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
