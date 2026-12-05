import type { Metadata } from "next";
import { LegalPage } from "../components/LegalPage";
import { getSiteSection } from "@/lib/cms";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSiteSection("site.seo");
  return {
    title: seo.pages.privacy.title,
    description: seo.pages.privacy.description,
  };
}

export default function PrivacyPage() {
  return <LegalPage sectionKey="legal.privacy" />;
}
