import type { Metadata } from "next";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import { CollectionArchiveView } from "../components/CollectionArchiveView";
import { CollectionItemView } from "../components/CollectionItemView";
import { CustomPageView } from "../components/CustomPageView";
import { JsonLdScript } from "../components/SeoMarkup";
import {
  buildBreadcrumbJsonLd,
  buildRouteMetadata,
  buildWebPageJsonLd,
  getActiveRedirect,
  getCollectionBySlug,
  getCollectionItemBySlug,
  getCollectionItemForPreviewBySlug,
  getCustomPageBySlug,
  getCustomPageForPreviewBySlug,
  getPublishedCollectionItems,
  getSeoOverride,
  getSiteChrome,
  getSiteSection,
  getSiteUrl,
  resolveBreadcrumbTrail,
} from "@/lib/cms";
import {
  PageBlockSchema,
  RESERVED_COLLECTION_SLUGS,
} from "@/lib/cms-schemas";
import { verifyPreviewToken } from "@/lib/mcp/auth";
import { z } from "zod";

export const revalidate = 60;

const BlocksListSchema = z.array(PageBlockSchema);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug: segments } = await params;
  if (!segments || segments.length === 0) return {};

  // Preview routes are noindex
  if (segments[0] === "preview" || (segments.length === 3 && segments[1] === "preview")) {
    return {
      title: "Draft Preview — Jarwix",
      robots: { index: false, follow: false },
    };
  }

  if (RESERVED_COLLECTION_SLUGS.has(segments[0])) {
    return {};
  }

  const fullPath = segments.join("/");
  const routePath = `/${fullPath}`;
  const [customPage, seo, seoOverride] = await Promise.all([
    getCustomPageBySlug(fullPath),
    getSiteSection("site.seo"),
    getSeoOverride(routePath),
  ]);

  if (customPage) {
    const title = customPage.seoTitle ?? `${customPage.title} — ${seo.siteName}`;
    const description =
      customPage.seoDescription ?? customPage.subtitle ?? seo.defaultDescription;
    return buildRouteMetadata({
      path: routePath,
      fallbackTitle: title,
      fallbackDescription: description,
      ogImage: customPage.ogImage,
      override: seoOverride,
    });
  }

  if (segments.length === 1) {
    const col = await getCollectionBySlug(segments[0]);
    if (!col) return { title: `Not Found — ${seo.siteName}` };
    const title = col.seoTitle ?? `${col.title} — ${seo.siteName}`;
    const description = col.seoDescription ?? col.description;
    return buildRouteMetadata({
      path: routePath,
      fallbackTitle: title,
      fallbackDescription: description,
      ogImage: col.ogImage,
      fallbackImage: col.heroImage,
      override: seoOverride,
    });
  }

  if (segments.length === 2) {
    const item = await getCollectionItemBySlug(segments[0], segments[1]);
    if (!item) return { title: `Not Found — ${seo.siteName}` };
    const title = item.seoTitle ?? `${item.title} — ${seo.siteName}`;
    const description = item.seoDescription ?? item.excerpt;
    return buildRouteMetadata({
      path: routePath,
      fallbackTitle: title,
      fallbackDescription: description,
      ogImage: item.ogImage,
      fallbackImage: item.coverImage,
      badge: item.badge ?? item.priceLabel,
      override: seoOverride,
    });
  }

  return { title: `Not Found — ${seo.siteName}` };
}

export default async function DynamicRoutePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { slug: segments } = await params;
  if (!segments || segments.length === 0) {
    notFound();
  }

  // 1. Custom Page Draft Preview: /preview/<page-slug...>
  if (segments[0] === "preview" && segments.length >= 2) {
    const pageSlug = segments.slice(1).join("/");
    const { token = "" } = await searchParams;
    if (!verifyPreviewToken("page-preview", pageSlug, token)) {
      notFound();
    }
    const [page, chrome, auditData] = await Promise.all([
      getCustomPageForPreviewBySlug(pageSlug),
      getSiteChrome(),
      getSiteSection("home.audit"),
    ]);
    if (!page) notFound();
    return (
      <CustomPageView
        page={page}
        navData={chrome.nav}
        footerData={chrome.footer}
        serviceLinks={chrome.serviceLinks}
        auditData={auditData}
        isPreview
      />
    );
  }

  // 2. Collection Item Draft Preview: /<collection>/preview/<item-slug>
  if (segments.length === 3 && segments[1] === "preview") {
    const [collectionSlug, , itemSlug] = segments;
    if (RESERVED_COLLECTION_SLUGS.has(collectionSlug)) {
      notFound();
    }
    const { token = "" } = await searchParams;
    if (!verifyPreviewToken("collection-preview", `${collectionSlug}/${itemSlug}`, token)) {
      notFound();
    }
    const [item, chrome, auditData] = await Promise.all([
      getCollectionItemForPreviewBySlug(collectionSlug, itemSlug),
      getSiteChrome(),
      getSiteSection("home.audit"),
    ]);
    if (!item) notFound();
    return (
      <CollectionItemView
        collection={item.collection}
        item={item}
        navData={chrome.nav}
        footerData={chrome.footer}
        serviceLinks={chrome.serviceLinks}
        auditData={auditData}
        isPreview
      />
    );
  }

  // Reserved built-in routes must never be shadowed here
  if (RESERVED_COLLECTION_SLUGS.has(segments[0])) {
    notFound();
  }

  const fullPath = segments.join("/");
  const routePath = `/${fullPath}`;
  const activeRedirect = await getActiveRedirect(fullPath);
  if (activeRedirect) {
    if (activeRedirect.permanent) permanentRedirect(activeRedirect.destination);
    redirect(activeRedirect.destination);
  }

  const [customPage, chrome, auditData, seoOverride, seo] = await Promise.all([
    getCustomPageBySlug(fullPath),
    getSiteChrome(),
    getSiteSection("home.audit"),
    getSeoOverride(routePath),
    getSiteSection("site.seo"),
  ]);

  // 3. Published Custom Composable Page at ANY path (/notification, /pricing, /offers/q4, etc.)
  if (customPage) {
    const trail = await resolveBreadcrumbTrail({
      path: routePath,
      currentLabel: customPage.title,
      seoOverride,
    });
    const parsedBlocks = BlocksListSchema.safeParse(customPage.sections);
    const faqItems = parsedBlocks.success
      ? parsedBlocks.data.flatMap((b) => (b.type === "faqs" ? b.items : []))
      : [];
    const faqMainEntity = faqItems.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    }));
    const primaryNode = buildWebPageJsonLd({
      path: routePath,
      name: customPage.seoTitle ?? customPage.title,
      description:
        customPage.seoDescription ?? customPage.subtitle ?? seo.defaultDescription,
      defaultType: "WebPage",
      override: seoOverride,
    });
    if (seoOverride?.jsonLdType === "FAQPage" && faqMainEntity.length > 0) {
      Object.assign(primaryNode, { mainEntity: faqMainEntity });
    }
    const jsonLdNodes: Record<string, unknown>[] = [
      primaryNode,
      buildBreadcrumbJsonLd(trail),
    ];
    if (faqMainEntity.length > 0 && seoOverride?.jsonLdType !== "FAQPage") {
      jsonLdNodes.push({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqMainEntity,
      });
    }

    return (
      <>
        <JsonLdScript data={jsonLdNodes} />
        <CustomPageView
          page={customPage}
          navData={chrome.nav}
          footerData={chrome.footer}
          serviceLinks={chrome.serviceLinks}
          auditData={auditData}
          breadcrumbs={seoOverride?.showBreadcrumbs ? trail : undefined}
        />
      </>
    );
  }

  // 4. Published 1-segment Collection Archive (/products, /courses, etc.)
  if (segments.length === 1) {
    const [col, items] = await Promise.all([
      getCollectionBySlug(segments[0]),
      getPublishedCollectionItems(segments[0]),
    ]);
    if (col) {
      const trail = await resolveBreadcrumbTrail({
        path: routePath,
        currentLabel: col.title,
        seoOverride,
      });
      return (
        <>
          <JsonLdScript
            data={[
              buildWebPageJsonLd({
                path: routePath,
                name: col.seoTitle ?? col.title,
                description: col.seoDescription ?? col.description,
                defaultType: "CollectionPage",
                override: seoOverride,
              }),
              buildBreadcrumbJsonLd(trail),
            ]}
          />
          <CollectionArchiveView
            collection={col}
            items={items}
            navData={chrome.nav}
            footerData={chrome.footer}
            serviceLinks={chrome.serviceLinks}
            auditData={auditData}
            breadcrumbs={seoOverride?.showBreadcrumbs ? trail : undefined}
          />
        </>
      );
    }
  }

  // 5. Published 2-segment Collection Item (/products/<slug>)
  if (segments.length === 2) {
    const item = await getCollectionItemBySlug(segments[0], segments[1]);
    if (item) {
      const siteUrl = getSiteUrl();
      const itemUrl = `${siteUrl}${routePath}`;
      const trail = await resolveBreadcrumbTrail({
        path: routePath,
        currentLabel: item.title,
        seoOverride,
      });
      const defaultItemType = item.priceLabel ? "Product" : "WebPage";
      const entityType = seoOverride?.jsonLdType || defaultItemType;
      const entityNode: Record<string, unknown> =
        entityType === "Article"
          ? {
              "@context": "https://schema.org",
              "@type": "Article",
              headline: seoOverride?.seoTitle?.trim() || item.seoTitle || item.title,
              description: seoOverride?.seoDescription?.trim() || item.seoDescription || item.excerpt,
              url: itemUrl,
              publisher: { "@id": `${siteUrl}/#organization` },
            }
          : {
              "@context": "https://schema.org",
              "@type": entityType,
              name: seoOverride?.seoTitle?.trim() || item.seoTitle || item.title,
              description: seoOverride?.seoDescription?.trim() || item.seoDescription || item.excerpt,
              url: itemUrl,
            };

      return (
        <>
          <JsonLdScript data={[entityNode, buildBreadcrumbJsonLd(trail)]} />
          <CollectionItemView
            collection={item.collection}
            item={item}
            navData={chrome.nav}
            footerData={chrome.footer}
            serviceLinks={chrome.serviceLinks}
            auditData={auditData}
            breadcrumbs={seoOverride?.showBreadcrumbs ? trail : undefined}
          />
        </>
      );
    }
  }

  notFound();
}
