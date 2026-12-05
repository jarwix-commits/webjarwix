import type { Metadata } from "next";
import { LegalPage } from "../components/LegalPage";
import { buildRouteMetadata, getSiteSection } from "@/lib/cms";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSiteSection("site.seo");
  return buildRouteMetadata({
    path: "/cookies",
    fallbackTitle: seo.pages.cookies.title,
    fallbackDescription: seo.pages.cookies.description,
  });
}

export default function CookiesPage() {
  return <LegalPage sectionKey="legal.cookies" />;
}
