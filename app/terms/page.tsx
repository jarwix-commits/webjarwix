import type { Metadata } from "next";
import { LegalPage } from "../components/LegalPage";
import { getSiteSection } from "@/lib/cms";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSiteSection("site.seo");
  return {
    title: seo.pages.terms.title,
    description: seo.pages.terms.description,
  };
}

export default function TermsPage() {
  return <LegalPage sectionKey="legal.terms" />;
}
