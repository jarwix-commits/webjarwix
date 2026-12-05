import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { getSiteChrome } from "@/lib/cms";

export default async function ServicesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const chrome = await getSiteChrome();

  return (
    <>
      <Navbar data={chrome.nav} />
      <main>{children}</main>
      <Footer
        data={chrome.footer}
        serviceLinks={chrome.serviceLinks}
      />
    </>
  );
}
