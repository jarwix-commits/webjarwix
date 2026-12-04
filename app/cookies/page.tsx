import type { Metadata } from "next";
import { LegalPage } from "../components/LegalPage";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Cookie Policy — Jarwix",
  description: "Jarwix cookie usage and browser control guide.",
};

export default function CookiesPage() {
  return <LegalPage sectionKey="legal.cookies" />;
}
