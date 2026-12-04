import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { getServices, getSiteSection } from "@/lib/cms";

export default async function ServicesLayout({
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
