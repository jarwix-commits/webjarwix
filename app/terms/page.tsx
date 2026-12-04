import type { Metadata } from "next";
import { LegalPage } from "../components/LegalPage";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Terms of Service — Jarwix",
  description: "Terms of Service governing use of Jarwix services and website.",
};

export default function TermsPage() {
  return <LegalPage sectionKey="legal.terms" />;
}
