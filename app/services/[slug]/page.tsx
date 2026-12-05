import type { Metadata } from "next";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import ServicePage from "../../components/ServicePage";
import {
  buildPageOgImages,
  getActiveRedirect,
  getServiceBySlug,
  getServices,
  getSiteSection,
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
  const [service, seo] = await Promise.all([
    getServiceBySlug(slug),
    getSiteSection("site.seo"),
  ]);
  if (!service) {
    return { title: `Service Not Found — ${seo.siteName}` };
  }
  const title = service.seoTitle ?? `${service.title} — ${seo.siteName}`;
  const description = service.seoDescription ?? service.description;
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: buildPageOgImages({
        fallbackImage: service.heroImage,
        title: service.title,
        subtitle: service.tagline,
        badge: `${service.number} / Service`,
      }),
    },
  };
}

export default async function DynamicServicePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const activeRedirect = await getActiveRedirect(`/services/${slug}`);
  if (activeRedirect) {
    if (activeRedirect.permanent) permanentRedirect(activeRedirect.destination);
    redirect(activeRedirect.destination);
  }

  const [service, pageCopy, auditData] = await Promise.all([
    getServiceBySlug(slug),
    getSiteSection("services.page"),
    getSiteSection("home.audit"),
  ]);
  if (!service) notFound();

  return (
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
    />
  );
}
