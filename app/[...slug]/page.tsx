import type { Metadata } from "next";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import { CollectionArchiveView } from "../components/CollectionArchiveView";
import { CollectionItemView } from "../components/CollectionItemView";
import { CustomPageView } from "../components/CustomPageView";
import {
  buildPageOgImages,
  getActiveRedirect,
  getCollectionBySlug,
  getCollectionItemBySlug,
  getCollectionItemForPreviewBySlug,
  getCustomPageBySlug,
  getCustomPageForPreviewBySlug,
  getPublishedCollectionItems,
  getSiteChrome,
  getSiteSection,
} from "@/lib/cms";
import { RESERVED_COLLECTION_SLUGS } from "@/lib/cms-schemas";
import { verifyPreviewToken } from "@/lib/mcp/auth";

export const revalidate = 60;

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
  const [customPage, seo] = await Promise.all([
    getCustomPageBySlug(fullPath),
    getSiteSection("site.seo"),
  ]);

  if (customPage) {
    const title = customPage.seoTitle ?? `${customPage.title} — ${seo.siteName}`;
    const description =
      customPage.seoDescription ?? customPage.subtitle ?? seo.defaultDescription;
    return {
      title,
      description,
      openGraph: {
        title,
        description,
        images: buildPageOgImages({
          ogImage: customPage.ogImage,
          title: customPage.title,
          subtitle: customPage.subtitle,
        }),
      },
    };
  }

  if (segments.length === 1) {
    const col = await getCollectionBySlug(segments[0]);
    if (!col) return { title: `Not Found — ${seo.siteName}` };
    const title = col.seoTitle ?? `${col.title} — ${seo.siteName}`;
    const description = col.seoDescription ?? col.description;
    return {
      title,
      description,
      openGraph: {
        title,
        description,
        images: buildPageOgImages({
          ogImage: col.ogImage,
          fallbackImage: col.heroImage,
          title: col.title,
          subtitle: col.tagline ?? col.description,
        }),
      },
    };
  }

  if (segments.length === 2) {
    const item = await getCollectionItemBySlug(segments[0], segments[1]);
    if (!item) return { title: `Not Found — ${seo.siteName}` };
    const title = item.seoTitle ?? `${item.title} — ${seo.siteName}`;
    const description = item.seoDescription ?? item.excerpt;
    return {
      title,
      description,
      openGraph: {
        title,
        description,
        images: buildPageOgImages({
          ogImage: item.ogImage,
          fallbackImage: item.coverImage,
          title: item.title,
          subtitle: item.excerpt,
          badge: item.badge ?? item.priceLabel,
        }),
      },
    };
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
  const activeRedirect = await getActiveRedirect(fullPath);
  if (activeRedirect) {
    if (activeRedirect.permanent) permanentRedirect(activeRedirect.destination);
    redirect(activeRedirect.destination);
  }

  const [customPage, chrome, auditData] = await Promise.all([
    getCustomPageBySlug(fullPath),
    getSiteChrome(),
    getSiteSection("home.audit"),
  ]);

  // 3. Published Custom Composable Page at ANY path (/notification, /pricing, /offers/q4, etc.)
  if (customPage) {
    return (
      <CustomPageView
        page={customPage}
        navData={chrome.nav}
        footerData={chrome.footer}
        serviceLinks={chrome.serviceLinks}
        auditData={auditData}
      />
    );
  }

  // 4. Published 1-segment Collection Archive (/products, /courses, etc.)
  if (segments.length === 1) {
    const [col, items] = await Promise.all([
      getCollectionBySlug(segments[0]),
      getPublishedCollectionItems(segments[0]),
    ]);
    if (col) {
      return (
        <CollectionArchiveView
          collection={col}
          items={items}
          navData={chrome.nav}
          footerData={chrome.footer}
          serviceLinks={chrome.serviceLinks}
          auditData={auditData}
        />
      );
    }
  }

  // 5. Published 2-segment Collection Item (/products/<slug>)
  if (segments.length === 2) {
    const item = await getCollectionItemBySlug(segments[0], segments[1]);
    if (item) {
      return (
        <CollectionItemView
          collection={item.collection}
          item={item}
          navData={chrome.nav}
          footerData={chrome.footer}
          serviceLinks={chrome.serviceLinks}
          auditData={auditData}
        />
      );
    }
  }

  notFound();
}
