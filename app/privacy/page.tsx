import type { Metadata } from "next";
import { LegalPage } from "../components/LegalPage";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Privacy Policy — Jarwix",
  description: "Jarwix privacy policy and data handling practices.",
};

export default function PrivacyPage() {
  return <LegalPage sectionKey="legal.privacy" />;
}
