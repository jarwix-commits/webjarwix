import type { Metadata } from "next";
import { LegalPage } from "../components/LegalPage";
import { buildRouteMetadata, getSiteSection } from "@/lib/cms";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSiteSection("site.seo");
  return buildRouteMetadata({
    path: "/terms",
    fallbackTitle: seo.pages.terms.title,
    fallbackDescription: seo.pages.terms.description,
  });
}

export default function TermsPage() {
  return <LegalPage sectionKey="legal.terms" />;
}
