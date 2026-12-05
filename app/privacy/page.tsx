import type { Metadata } from "next";
import { LegalPage } from "../components/LegalPage";
import { buildRouteMetadata, getSiteSection } from "@/lib/cms";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSiteSection("site.seo");
  return buildRouteMetadata({
    path: "/privacy",
    fallbackTitle: seo.pages.privacy.title,
    fallbackDescription: seo.pages.privacy.description,
  });
}

export default function PrivacyPage() {
  return <LegalPage sectionKey="legal.privacy" />;
}
