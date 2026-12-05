import type { Metadata } from "next";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import ServicePage from "../../components/ServicePage";
import { JsonLdScript } from "../../components/SeoMarkup";
import {
  buildBreadcrumbJsonLd,
  buildRouteMetadata,
  getActiveRedirect,
  getSeoOverride,
  getServiceBySlug,
  getServices,
  getSiteSection,
  getSiteUrl,
  resolveBreadcrumbTrail,
} from "@/lib/cms";

export const revalidate = 60;

export async function generateStaticParams() {
  const services = await getServices();
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const routePath = `/services/${slug}`;
  const [service, seo, seoOverride] = await Promise.all([
    getServiceBySlug(slug),
    getSiteSection("site.seo"),
    getSeoOverride(routePath),
  ]);
  if (!service) {
    return { title: `Service Not Found — ${seo.siteName}` };
  }
  const title = service.seoTitle ?? `${service.title} — ${seo.siteName}`;
  const description = service.seoDescription ?? service.description;
  return buildRouteMetadata({
    path: routePath,
    fallbackTitle: title,
    fallbackDescription: description,
    fallbackImage: service.heroImage,
    badge: `${service.number} / Service`,
    override: seoOverride,
  });
}

export default async function DynamicServicePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const routePath = `/services/${slug}`;
  const activeRedirect = await getActiveRedirect(routePath);
  if (activeRedirect) {
    if (activeRedirect.permanent) permanentRedirect(activeRedirect.destination);
    redirect(activeRedirect.destination);
  }

  const [service, pageCopy, auditData, seoOverride] = await Promise.all([
    getServiceBySlug(slug),
    getSiteSection("services.page"),
    getSiteSection("home.audit"),
    getSeoOverride(routePath),
  ]);
  if (!service) notFound();

  const siteUrl = getSiteUrl();
  const serviceUrl = `${siteUrl}${routePath}`;
  const trail = await resolveBreadcrumbTrail({
    path: routePath,
    currentLabel: service.title,
    seoOverride,
  });

  const jsonLdNodes: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": seoOverride?.jsonLdType || "Service",
      "@id": `${serviceUrl}/#service`,
      name: seoOverride?.seoTitle?.trim() || service.title,
      description: seoOverride?.seoDescription?.trim() || service.description,
      serviceType: service.title,
      url: serviceUrl,
      provider: { "@id": `${siteUrl}/#organization` },
    },
    buildBreadcrumbJsonLd(trail),
  ];

  if (service.faqs.length > 0) {
    jsonLdNodes.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: service.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.a,
        },
      })),
    });
  }

  return (
    <>
      <JsonLdScript data={jsonLdNodes} />
      <ServicePage
        data={{
          number: `${service.number} / Service`,
          title: service.title,
          tagline: service.tagline,
          description: service.description,
          iconName: service.iconName,
          color: service.color,
          heroImage: service.heroImage,
          what: service.what,
          includes: service.includes,
          results: service.results,
          faqs: service.faqs,
        }}
        labels={pageCopy}
        auditData={auditData}
        breadcrumbs={seoOverride?.showBreadcrumbs ? trail : undefined}
      />
    </>
  );
}
