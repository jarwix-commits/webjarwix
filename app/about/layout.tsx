import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import type { Metadata } from "next";
import { getServices, getSiteSection } from "@/lib/cms";

export const metadata: Metadata = {
  title: "About Us — Jarwix",
  description:
    "Know more about Jarwix, an AI-powered growth agency built for ambitious businesses across the US, UK, and India. Discover our mission, values, and journey.",
};

export default async function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [footerData, services] = await Promise.all([
    getSiteSection("site.footer"),
    getServices(),
  ]);

  return (
    <>
      <Navbar />
      <main>{children}</main>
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
