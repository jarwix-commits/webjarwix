import type { Metadata } from "next";
import { LegalPage } from "../components/LegalPage";
import { getSiteSection } from "@/lib/cms";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSiteSection("site.seo");
  return {
    title: seo.pages.cookies.title,
    description: seo.pages.cookies.description,
  };
}

export default function CookiesPage() {
  return <LegalPage sectionKey="legal.cookies" />;
}
