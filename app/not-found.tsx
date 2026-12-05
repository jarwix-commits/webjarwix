import Link from "next/link";
import { RiArrowRightLine } from "@remixicon/react";
import Navbar from "./components/Navbar";
import { getSiteChrome, getSiteSection } from "@/lib/cms";

export default async function NotFound() {
  const [chrome, page] = await Promise.all([
    getSiteChrome(),
    getSiteSection("notfound.page"),
  ]);

  return (
    <>
      <Navbar data={chrome.nav} />
      <main className="min-h-screen bg-[#050505] flex items-center justify-center px-4 sm:px-6 md:px-8 lg:px-12 py-32">
        <div className="max-w-site mx-auto w-full text-center">
          <p
            className="text-[10px] tracking-[0.24em] uppercase font-semibold mb-5"
            style={{ color: "#FF5A1F" }}
          >
            {page.eyebrow}
          </p>
          <h1
            className="text-5xl sm:text-6xl md:text-7xl leading-[0.9] mb-6"
            style={{ fontFamily: '"Hanson Bold", serif', color: "#FFF5F0" }}
          >
            {page.heading}
          </h1>
          <p
            className="text-sm sm:text-base max-w-md mx-auto leading-relaxed mb-10"
            style={{ color: "rgba(255,245,240,0.58)" }}
          >
            {page.description}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/"
              className="group inline-flex items-center gap-3 rounded-full pl-6 pr-1.5 py-1.5 font-semibold text-sm transition-all duration-300 hover:gap-4"
              style={{
                background: "linear-gradient(120deg, #0E0E0E, #FF5A1F)",
                color: "#FFF5F0",
              }}
            >
              {page.primaryCtaLabel}
              <span
                className="flex items-center justify-center w-8 h-8 rounded-full"
                style={{ background: "rgba(0,0,0,0.15)" }}
              >
                <RiArrowRightLine size={15} style={{ color: "#FFF5F0" }} />
              </span>
            </Link>
            {page.secondaryLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-medium transition-colors hover:text-[#FFF5F0] px-4 py-2"
                style={{ color: "rgba(255,245,240,0.55)" }}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
