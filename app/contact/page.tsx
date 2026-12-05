import type { Metadata } from "next";
import Contact from "../components/Contact";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { JsonLdScript } from "../components/SeoMarkup";
import {
  buildBreadcrumbJsonLd,
  buildRouteMetadata,
  buildWebPageJsonLd,
  getSeoOverride,
  getSiteChrome,
  getSiteSection,
  resolveBreadcrumbTrail,
} from "@/lib/cms";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSiteSection("site.seo");
  return buildRouteMetadata({
    path: "/contact",
    fallbackTitle: seo.pages.contact.title,
    fallbackDescription: seo.pages.contact.description,
    badge: "Contact",
  });
}

export default async function ContactPage() {
  const [contactData, chrome, seo, seoOverride] = await Promise.all([
    getSiteSection("home.contact"),
    getSiteChrome(),
    getSiteSection("site.seo"),
    getSeoOverride("/contact"),
  ]);
  const trail = await resolveBreadcrumbTrail({
    path: "/contact",
    currentLabel: "Contact",
    seoOverride,
  });

  return (
    <main className="bg-black min-h-screen flex flex-col">
      <JsonLdScript
        data={[
          buildWebPageJsonLd({
            path: "/contact",
            name: seo.pages.contact.title,
            description: seo.pages.contact.description,
            defaultType: "ContactPage",
            override: seoOverride,
          }),
          buildBreadcrumbJsonLd(trail),
        ]}
      />
      <Navbar data={chrome.nav} />
      <div className="flex-grow flex flex-col justify-center pt-20">
        <Contact data={contactData} headingAs="h1" />
      </div>
      <Footer
        data={chrome.footer}
        serviceLinks={chrome.serviceLinks}
      />
    </main>
  );
}
