import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ServicePage from "../../components/ServicePage";
import { getServiceBySlug, getServices } from "@/lib/cms";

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
  const service = await getServiceBySlug(slug);
  if (!service) {
    return { title: "Service Not Found — Jarwix" };
  }
  return {
    title: service.seoTitle ?? `${service.title} — Jarwix`,
    description: service.seoDescription ?? service.description,
  };
}

export default async function DynamicServicePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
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
    />
  );
}
