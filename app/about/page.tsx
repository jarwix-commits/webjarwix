import AboutView from "./AboutView";
import { JsonLdScript } from "../components/SeoMarkup";
import {
  buildBreadcrumbJsonLd,
  buildWebPageJsonLd,
  getSeoOverride,
  getSiteSection,
  resolveBreadcrumbTrail,
} from "@/lib/cms";

export const revalidate = 60;

export default async function AboutPage() {
  const [data, seo, seoOverride] = await Promise.all([
    getSiteSection("about.page"),
    getSiteSection("site.seo"),
    getSeoOverride("/about"),
  ]);
  const trail = await resolveBreadcrumbTrail({
    path: "/about",
    currentLabel: "About",
    seoOverride,
  });

  return (
    <>
      <JsonLdScript
        data={[
          buildWebPageJsonLd({
            path: "/about",
            name: seo.pages.about.title,
            description: seo.pages.about.description,
            defaultType: "AboutPage",
            override: seoOverride,
          }),
          buildBreadcrumbJsonLd(trail),
        ]}
      />
      <AboutView data={data} />
    </>
  );
}
