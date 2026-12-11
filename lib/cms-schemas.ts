import { z } from "zod";

/** Canonical public routes rendered with global layout/navigation/footer. */
export const PUBLIC_ROUTES = [
  "/",
  "/about",
  "/services",
  "/portfolio",
  "/blog",
  "/contact",
  "/privacy",
  "/terms",
  "/cookies",
] as const;

/** Restricts external URLs to http/https so javascript: or data: URIs are rejected. */
export const SafeHttpUrlSchema = z
  .string()
  .trim()
  .url()
  .refine((value) => {
    try {
      const parsed = new URL(value);
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
      return false;
    }
  }, "URL must use http:// or https://");

/** Routes reserved for built-in Next.js App Router pages and endpoints. */
export const RESERVED_COLLECTION_SLUGS = new Set([
  "about",
  "admin",
  "api",
  "apple-icon",
  "blog",
  "contact",
  "cookies",
  "favicon.ico",
  "generated_image",
  "icon",
  "opengraph-image",
  "portfolio",
  "preview",
  "privacy",
  "robots.txt",
  "services",
  "sitemap",
  "sitemap.xml",
  "terms",
]);

/** Allows safe relative app paths (/...), #audit modal trigger, or http(s):// URLs. */
export const SafeHrefOrPathSchema = z
  .string()
  .trim()
  .min(1)
  .refine((value) => {
    if (value.startsWith("/") && !value.startsWith("//")) return true;
    try {
      const parsed = new URL(value);
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
      return false;
    }
  }, "Must be a relative /path or http(s):// URL");

/** Allows safe hex colors (#RRGGBB). */
export const HexColorSchema = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, "Must be a 6-digit hex color like #FF5A1F");

/** Optional ISO-8601 datetime string (used for scheduled publish/start/end windows). */
export const IsoDatetimeOptionalSchema = z
  .string()
  .trim()
  .datetime({ offset: true, message: "Must be an ISO-8601 datetime (e.g. 2026-12-10T10:00:00Z)" })
  .optional()
  .nullable();

const ALLOWLISTED_VIDEO_HOSTS = new Set([
  "www.youtube.com",
  "youtube.com",
  "youtu.be",
  "www.youtube-nocookie.com",
  "player.vimeo.com",
  "vimeo.com",
]);

const ALLOWLISTED_EMBED_HOSTS = new Set([
  "calendly.com",
  "cal.com",
  "app.cal.com",
  "tally.so",
  "form.typeform.com",
]);

export const SafeVideoUrlSchema = z
  .string()
  .trim()
  .url()
  .refine((value) => {
    try {
      const parsed = new URL(value);
      if (parsed.protocol !== "https:") return false;
      if (ALLOWLISTED_VIDEO_HOSTS.has(parsed.hostname.toLowerCase())) return true;
      return /\.(mp4|webm|ogg)(\?.*)?$/i.test(parsed.pathname);
    } catch {
      return false;
    }
  }, "Must be an https:// YouTube, Vimeo, or .mp4/.webm video URL");

export const SafeEmbedUrlSchema = z
  .string()
  .trim()
  .url()
  .refine((value) => {
    try {
      const parsed = new URL(value);
      return (
        parsed.protocol === "https:" &&
        ALLOWLISTED_EMBED_HOSTS.has(parsed.hostname.toLowerCase())
      );
    } catch {
      return false;
    }
  }, "Embed URL must use https:// from calendly.com, cal.com, app.cal.com, tally.so, or form.typeform.com");

/** Allows CTA targets: #audit (opens free audit modal), relative /path, or http(s):// URL. */
export const SafeActionHrefSchema = z
  .string()
  .trim()
  .min(1)
  .refine((value) => {
    if (value === "#audit") return true;
    if (value.startsWith("/") && !value.startsWith("//")) return true;
    try {
      const parsed = new URL(value);
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
      return false;
    }
  }, "Must be #audit, a relative /path, or http(s):// URL");

export const ServiceIconSchema = z.enum([
  "megaphone",
  "global",
  "pen-nib",
  "robot",
]);

export type ServiceIconName = z.infer<typeof ServiceIconSchema>;

export const ServiceCardStatSchema = z.object({
  value: z.string().min(1),
  label: z.string().min(1),
});

export const ServiceFeatureSchema = z.object({
  title: z.string().min(1),
  body: z.string().min(1),
});

export const ServiceFaqSchema = z.object({
  q: z.string().min(1),
  a: z.string().min(1),
});

export const ServiceContentSchema = z.object({
  slug: z
    .string()
    .min(2)
    .regex(/^[a-z0-9-]+$/, "Slug must use lowercase letters, numbers, and hyphens"),
  number: z.string().min(1),
  title: z.string().min(2),
  tagline: z.string().min(2),
  description: z.string().min(5),
  iconName: ServiceIconSchema,
  color: z.string().default("#FF5A1F"),
  heroImage: SafeHrefOrPathSchema,
  cardImage: SafeHrefOrPathSchema,
  homeItems: z.array(z.string().min(1)).min(1),
  offerings: z.array(z.string().min(1)).min(1),
  overviewStat: ServiceCardStatSchema,
  what: z.array(ServiceFeatureSchema).min(1),
  includes: z.array(z.string().min(1)).min(1),
  results: z.array(ServiceCardStatSchema).min(1),
  faqs: z.array(ServiceFaqSchema),
  seoTitle: z.string().optional().nullable(),
  seoDescription: z.string().optional().nullable(),
  sortOrder: z.number().int().default(0),
  published: z.boolean().default(true),
});

export type ServiceContent = z.infer<typeof ServiceContentSchema>;

// ─── Section Schemas ─────────────────────────────────────────────────────────

export const HomeHeroSchema = z.object({
  brandName: z.string().min(1),
  h1: z.string().min(1).default("JARWIX"),
  tagline: z.string().min(1),
  description: z.string().min(1),
  ctaLabel: z.string().min(1),
  videoUrl: SafeHttpUrlSchema,
});

export const HomeTickerSchema = z.object({
  items: z.array(z.string().min(1)).min(1),
  speed: z.number().positive().default(28),
});

export const MediaImageItemSchema = z.object({
  src: SafeHrefOrPathSchema,
  alt: z.string().min(1),
  label: z.string().optional(),
});

export type MediaImageItem = z.infer<typeof MediaImageItemSchema>;

export const BentoShowcaseCardSchema = z.object({
  title: z.string().min(1),
  subtitle: z.string().min(1),
  image: SafeHrefOrPathSchema,
  iconName: ServiceIconSchema,
  accentColor: z.string().default("#FF5A1F"),
  href: SafeHrefOrPathSchema.default("/services"),
});

export type BentoShowcaseCard = z.infer<typeof BentoShowcaseCardSchema>;

export const DEFAULT_BENTO_SHOWCASE_CARDS: BentoShowcaseCard[] = [
  {
    title: "Digital Marketing",
    subtitle: "AI-powered",
    image:
      "/generated_image/webp/lone-figure-standing-on-a-dark-floating-rock-island-in-deep-space-holding-a-glowing-tablet.webp",
    iconName: "megaphone",
    accentColor: "#FF5A1F",
    href: "/services/digital-marketing",
  },
  {
    title: "Automation & AI",
    subtitle: "Systems that run 24/7",
    image:
      "/generated_image/webp/lone-robotic-arm-emerging-from-dark-void-single-glowing-amber.webp",
    iconName: "robot",
    accentColor: "#FF5A1F",
    href: "/services/automation-ai",
  },
  {
    title: "Web & SEO",
    subtitle: "Speed · Conversions",
    image:
      "/generated_image/webp/single-glowing-wireframe-structure-rising-from-dark-ocean-one-tiny-figure-beside-it-amber-light-vast-empty-sky-cinematic-aerial.webp",
    iconName: "global",
    accentColor: "#FF5A1F",
    href: "/services/web-seo",
  },
  {
    title: "Creative Design",
    subtitle: "Brands to remember",
    image:
      "/generated_image/webp/artist-standing-before-single-enormous-blank-canvas-glowing-amber-dark-studio-minimal.webp",
    iconName: "pen-nib",
    accentColor: "#FF5A1F",
    href: "/services/creative-design",
  },
];

export const HomeBentoSchema = z.object({
  label: z.string().min(1),
  headingWords: z.array(z.string().min(1)).min(1),
  approachTag: z.string().min(1),
  approachTitle: z.string().min(1),
  approachSubtitle: z.string().min(1),
  reachTag: z.string().min(1),
  reachTitle: z.string().min(1),
  reachSubtitle: z.string().min(1),
  alwaysOnTitle: z.string().min(1),
  alwaysOnSubtitle: z.string().min(1),
  ctaHeadline: z.string().min(1),
  ctaLabel: z.string().min(1),
  showcaseCards: z
    .array(BentoShowcaseCardSchema)
    .min(1)
    .default(DEFAULT_BENTO_SHOWCASE_CARDS),
});

export const HomeStatementSchema = z.object({
  text: z.string().min(1),
  accentWords: z.array(z.string().min(1)),
});

export const HomeServicesSectionSchema = z.object({
  label: z.string().min(1),
  headingWords: z.array(z.string().min(1)).min(1),
  spotlightLabel: z.string().min(1),
  spotlightTitle: z.string().min(1),
  spotlightImage: SafeHrefOrPathSchema,
  cardCtaLabel: z.string().min(1).default("Learn more"),
});

export const StatItemSchema = z.object({
  value: z.string().min(1),
  suffix: z.string().default(""),
  label: z.string().min(1),
});

export const DEFAULT_HOME_ABOUT_IMAGES: MediaImageItem[] = [
  {
    src: "/generated_image/webp/small-team-of-three-figures-huddled-around-a-single-glowing.webp",
    alt: "Team working",
  },
  {
    src: "/generated_image/webp/two-figures-standing-in-front-of-a-single-illuminated.webp",
    alt: "Strategy session",
  },
];

export const HomeAboutSchema = z.object({
  label: z.string().min(1),
  headingLines: z.array(z.string().min(1)).min(1),
  stats: z.array(StatItemSchema).min(1),
  body: z.string().min(1),
  pillars: z.array(ServiceFeatureSchema).min(1),
  ctaLabel: z.string().min(1).default("More about us"),
  ctaHref: SafeHrefOrPathSchema.default("/about"),
  galleryImages: z.array(MediaImageItemSchema).default(DEFAULT_HOME_ABOUT_IMAGES),
});

export const ProcessStepSchema = z.object({
  number: z.string().min(1),
  title: z.string().min(1),
  body: z.string().min(1),
  tags: z.array(z.string().min(1)),
});

export const HomeProcessSchema = z.object({
  label: z.string().min(1),
  headingWords: z.array(z.string().min(1)).min(1),
  helperText: z.string().min(1),
  backgroundImage: SafeHrefOrPathSchema,
  steps: z.array(ProcessStepSchema).min(1),
});

export const HomeAuditSchema = z.object({
  badge: z.string().min(1),
  headingLines: z.array(z.string().min(1)).min(1),
  description: z.string().min(1),
  ctaLabel: z.string().min(1),
  scheduleLabel: z.string().min(1),
  scheduleUrl: SafeHttpUrlSchema,
});

export const SocialLinkSchema = z.object({
  label: z.string().min(1),
  href: SafeHttpUrlSchema,
});

export const HomeContactSchema = z.object({
  label: z.string().min(1),
  headingLines: z.array(z.string().min(1)).min(1),
  email: z.string().email(),
  addressLines: z.array(z.string().min(1)).min(1),
  scheduleUrl: SafeHttpUrlSchema,
  socials: z.array(SocialLinkSchema),
  scheduleLabel: z.string().min(1).default("Or schedule a meeting →"),
  formCtaLabel: z.string().min(1).default("Send Message"),
  successTitle: z.string().min(1).default("Message received."),
  successBody: z
    .string()
    .min(1)
    .default(
      "Our team will contact you soon. In the meantime, feel free to schedule a meeting directly."
    ),
});

export const DEFAULT_ABOUT_GALLERY_ITEMS: MediaImageItem[] = [
  {
    src: "/generated_image/webp/two-figures-standing-in-front-of-a-single-illuminated.webp",
    alt: "Team strategy session",
    label: "Strategy sessions",
  },
  {
    src: "/generated_image/webp/lone-figure-moving-a-single-glowing-piece-across-a-dark.webp",
    alt: "Campaign planning",
    label: "Campaign planning",
  },
  {
    src: "/generated_image/webp/tiny-person-standing-at-the-base-of-a-single-enormous.webp",
    alt: "Data analytics",
    label: "Growth analytics",
  },
  {
    src: "/generated_image/webp/aerial-view-of-a-single-lit-room-inside-a-dark-stone.webp",
    alt: "Modern workspace",
    label: "How we work",
  },
];

export const AboutPageSchema = z.object({
  label: z.string().min(1),
  headingLines: z.array(z.string().min(1)).min(1),
  subtitle: z.string().min(1),
  stats: z.array(StatItemSchema).min(1),
  storyLabel: z.string().min(1),
  storyHeadlinePrefix: z.string().min(1),
  storyHeadlineAccent: z.string().min(1),
  storyParagraphs: z.array(z.string().min(1)).min(1),
  storyHighlights: z.array(z.string().min(1)),
  storyImage: SafeHrefOrPathSchema.default(
    "/generated_image/webp/small-team-of-three-figures-huddled-around-a-single-glowing.webp"
  ),
  storyImageAlt: z.string().min(1).default("Jarwix team collaborating"),
  galleryLabel: z.string().min(1).default("How we work"),
  galleryItems: z.array(MediaImageItemSchema).default(DEFAULT_ABOUT_GALLERY_ITEMS),
  valuesLabel: z.string().min(1),
  valuesTitle: z.string().min(1),
  values: z.array(
    z.object({
      number: z.string().min(1),
      title: z.string().min(1),
      body: z.string().min(1),
    })
  ),
  journeyLabel: z.string().min(1),
  journeyTitle: z.string().min(1),
  milestones: z.array(
    z.object({
      year: z.string().min(1),
      event: z.string().min(1),
    })
  ),
  ctaLabel: z.string().min(1),
  ctaTitle: z.string().min(1),
  ctaDescription: z.string().min(1),
  ctaButtonLabel: z.string().min(1).default("Claim Free Audit"),
});

export const ServicesHeroSchema = z.object({
  label: z.string().min(1),
  headingLines: z.array(z.string().min(1)).min(1),
  description: z.string().min(1),
  primaryCtaLabel: z.string().min(1),
  secondaryCtaLabel: z.string().min(1),
  heroImage: SafeHrefOrPathSchema,
});

export const NavChildLinkSchema = z.object({
  label: z.string().min(1),
  href: SafeHrefOrPathSchema,
});

export const NavLinkSchema = z.object({
  label: z.string().min(1),
  href: SafeHrefOrPathSchema,
  children: z.array(NavChildLinkSchema).max(12).optional(),
});

export const SiteNavSchema = z.object({
  brandName: z.string().min(1),
  logoImage: SafeHrefOrPathSchema,
  links: z.array(NavLinkSchema),
  ctaLabel: z.string().min(1),
  contactEmail: z.string().email(),
  motionToggleLabel: z.string().min(1).default("Reduce Motion"),
});

export const DEFAULT_FOOTER_NAV_LINKS = [
  { label: "Services", href: "/services" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "Blog", href: "/blog" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export const SiteFooterSchema = z.object({
  logoImage: SafeHrefOrPathSchema.default("/logo.svg"),
  description: z.string().min(1),
  tagline: z.string().min(1),
  copyright: z.string().min(1),
  newsletterTitle: z.string().min(1).default("Subscribe to our newsletter"),
  newsletterPlaceholder: z.string().min(1).default("Your email address"),
  newsletterButtonAriaLabel: z.string().min(1).default("Subscribe"),
  navColumnTitle: z.string().min(1).default("Navigation"),
  servicesColumnTitle: z.string().min(1).default("Services"),
  socialsColumnTitle: z.string().min(1).default("Follow us"),
  navLinks: z.array(NavLinkSchema).default(DEFAULT_FOOTER_NAV_LINKS),
  socials: z.array(SocialLinkSchema),
  policies: z.array(
    z.object({
      label: z.string().min(1),
      href: SafeHrefOrPathSchema,
    })
  ),
});

export const WorkCellSchema = z.object({
  src: SafeHrefOrPathSchema,
  fgSrc: SafeHrefOrPathSchema.optional().nullable(),
  label: z.string().min(1),
  featured: z.boolean().default(false),
});

export type WorkCell = z.infer<typeof WorkCellSchema>;

export const HomeWorkSchema = z.object({
  eyebrow: z.string().min(1),
  brandTitle: z.string().min(1),
  subtitle: z.string().min(1),
  cells: z.array(WorkCellSchema).length(9),
});

export const PortfolioPageSchema = z.object({
  eyebrow: z.string().min(1),
  heading: z.string().min(1),
  description: z.string().min(1),
  emptyMessage: z.string().min(1),
});

export const BlogPageSchema = z.object({
  eyebrow: z.string().min(1),
  heading: z.string().min(1),
  description: z.string().min(1),
  emptyTitle: z.string().min(1),
  emptyBody: z.string().min(1),
  backToBlogLabel: z.string().min(1).default("Back to all articles"),
});

export const ServicesPageSchema = z.object({
  bottomEyebrow: z.string().min(1),
  bottomTitle: z.string().min(1),
  bottomDescription: z.string().min(1),
  bottomCtaLabel: z.string().min(1),
  allServicesBackLabel: z.string().min(1),
  detailWhatLabel: z.string().min(1),
  detailIncludesEyebrow: z.string().min(1),
  detailIncludesTitle: z.string().min(1),
  detailResultsEyebrow: z.string().min(1),
  detailFaqsEyebrow: z.string().min(1),
  detailCtaPrefix: z.string().min(1),
  detailCtaDescription: z.string().min(1),
  detailPrimaryCtaLabel: z.string().min(1),
  detailSecondaryCtaLabel: z.string().min(1),
});

export const NotFoundPageSchema = z.object({
  eyebrow: z.string().min(1),
  heading: z.string().min(1),
  description: z.string().min(1),
  primaryCtaLabel: z.string().min(1),
  secondaryLinks: z.array(NavLinkSchema),
});

const PageSeoEntrySchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
});

export const SiteSeoSchema = z.object({
  siteName: z.string().min(1),
  defaultTitle: z.string().min(1),
  defaultDescription: z.string().min(1),
  ogHeadline: z.string().min(1),
  ogTagline: z.string().min(1),
  ogLogoPath: SafeHrefOrPathSchema.default("/logo.png"),
  gtmId: z
    .string()
    .regex(/^(GTM-[A-Z0-9]+)?$/, "Must be a valid GTM-XXXX container ID or empty")
    .default("GTM-NSVBNMQM"),
  pages: z.object({
    about: PageSeoEntrySchema,
    services: PageSeoEntrySchema,
    portfolio: PageSeoEntrySchema,
    blog: PageSeoEntrySchema,
    contact: PageSeoEntrySchema,
    privacy: PageSeoEntrySchema,
    terms: PageSeoEntrySchema,
    cookies: PageSeoEntrySchema,
  }),
});

export const SiteThemeSchema = z.object({
  accentColor: HexColorSchema.default("#FF5A1F"),
  backgroundColor: HexColorSchema.default("#0E0E0E"),
  surfaceColor: HexColorSchema.default("#121212"),
  textColor: HexColorSchema.default("#FFF5F0"),
  maxWidthPx: z.number().int().min(1080).max(1680).default(1440),
  displayHeadingUppercase: z.boolean().default(true),
  showLoader: z.boolean().default(true),
  loaderTagline: z.string().min(1).max(80).default("Elevate with AI."),
});

export const SiteAnnouncementSchema = z.object({
  enabled: z.boolean().default(false),
  tone: z.enum(["accent", "dark", "success"]).default("accent"),
  badge: z.string().max(40).optional().nullable(),
  text: z.string().min(1).max(240),
  linkLabel: z.string().max(60).optional().nullable(),
  linkHref: SafeActionHrefSchema.optional().nullable(),
  dismissible: z.boolean().default(true),
  startsAt: IsoDatetimeOptionalSchema,
  endsAt: IsoDatetimeOptionalSchema,
});

export const HOME_SECTION_IDS = [
  "hero",
  "work",
  "ticker",
  "bento",
  "statement",
  "services",
  "about",
  "process",
  "audit",
  "contact",
] as const;

export type HomeSectionId = (typeof HOME_SECTION_IDS)[number];

export const DEFAULT_HOME_LAYOUT_SECTIONS: { id: HomeSectionId; visible: boolean }[] = [
  { id: "hero", visible: true },
  { id: "work", visible: true },
  { id: "ticker", visible: true },
  { id: "bento", visible: true },
  { id: "statement", visible: true },
  { id: "services", visible: true },
  { id: "about", visible: true },
  { id: "process", visible: true },
  { id: "audit", visible: true },
  { id: "contact", visible: true },
];

export const HomeLayoutSchema = z.object({
  sections: z
    .array(
      z.object({
        id: z.enum(HOME_SECTION_IDS),
        visible: z.boolean().default(true),
      })
    )
    .min(1)
    .default(DEFAULT_HOME_LAYOUT_SECTIONS),
});

export const CollectionLayoutSchema = z.enum(["catalog", "grid", "editorial"]);

export const CollectionSpecSchema = z.object({
  label: z.string().min(1),
  value: z.string().min(1),
});

export const CollectionSchema = z.object({
  slug: z
    .string()
    .min(2)
    .max(64)
    .regex(/^[a-z0-9-]+$/, "Slug must use lowercase letters, numbers, and hyphens")
    .refine((slug) => !RESERVED_COLLECTION_SLUGS.has(slug), {
      message: "Slug is reserved by a built-in website route",
    }),
  title: z.string().min(1).max(120),
  tagline: z.string().max(160).optional().nullable(),
  description: z.string().min(5).max(1000),
  heroImage: SafeHrefOrPathSchema.optional().nullable(),
  layout: CollectionLayoutSchema.default("catalog"),
  ctaLabel: z.string().min(1).max(60).default("View Details"),
  emptyTitle: z.string().max(120).optional().nullable(),
  emptyBody: z.string().max(400).optional().nullable(),
  seoTitle: z.string().max(160).optional().nullable(),
  seoDescription: z.string().max(320).optional().nullable(),
  ogImage: SafeHrefOrPathSchema.optional().nullable(),
  showInNav: z.boolean().default(false),
  showInFooter: z.boolean().default(false),
  sortOrder: z.number().int().default(0),
  published: z.boolean().default(true),
});

export type CollectionInput = z.infer<typeof CollectionSchema>;

export const CollectionItemSchema = z.object({
  collectionSlug: z
    .string()
    .min(2)
    .max(64)
    .regex(/^[a-z0-9-]+$/, "Collection slug must use lowercase letters, numbers, and hyphens"),
  slug: z
    .string()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Slug must use lowercase letters, numbers, and hyphens"),
  title: z.string().min(2).max(180),
  excerpt: z.string().min(5).max(500),
  content: z.string().min(5).max(50000),
  coverImage: SafeHrefOrPathSchema.optional().nullable(),
  badge: z.string().max(60).optional().nullable(),
  priceLabel: z.string().max(80).optional().nullable(),
  ctaLabel: z.string().min(1).max(60).default("Get Started"),
  ctaUrl: SafeActionHrefSchema.optional().nullable(),
  features: z.array(z.string().min(1)).default([]),
  specs: z.array(CollectionSpecSchema).default([]),
  metadata: z.record(z.string(), z.unknown()).default({}),
  seoTitle: z.string().max(160).optional().nullable(),
  seoDescription: z.string().max(320).optional().nullable(),
  ogImage: SafeHrefOrPathSchema.optional().nullable(),
  featured: z.boolean().default(false),
  sortOrder: z.number().int().default(0),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
  publishedAt: IsoDatetimeOptionalSchema,
});

export type CollectionItemInput = z.infer<typeof CollectionItemSchema>;

// ─── Arbitrary Composable Pages (PageBuilder Blocks) ─────────────────────────

export const PageIconSchema = z.enum([
  "megaphone",
  "global",
  "pen-nib",
  "robot",
  "sparkles",
  "shield",
  "bell",
  "check",
  "bolt",
  "layers",
]);

export type PageIconName = z.infer<typeof PageIconSchema>;

export const PageActionButtonSchema = z.object({
  label: z.string().min(1).max(80),
  href: SafeActionHrefSchema,
});

export const PageHeadingTagSchema = z.enum(["h1", "h2", "h3"]);

export type PageHeadingTag = z.infer<typeof PageHeadingTagSchema>;

export const PageHeroBlockSchema = z.object({
  type: z.literal("hero"),
  eyebrow: z.string().max(100).optional(),
  headingLines: z.array(z.string().min(1)).min(1),
  headingTag: PageHeadingTagSchema.optional(),
  description: z.string().max(800).optional(),
  backgroundImage: SafeHrefOrPathSchema.optional().nullable(),
  align: z.enum(["left", "center"]).default("left"),
  primaryCta: PageActionButtonSchema.optional(),
  secondaryCta: PageActionButtonSchema.optional(),
});

export const PageAlertBlockSchema = z.object({
  type: z.literal("alert"),
  tone: z.enum(["accent", "info", "success", "warning"]).default("accent"),
  badge: z.string().max(60).optional(),
  title: z.string().min(1).max(200),
  message: z.string().min(1).max(2000),
  timestamp: z.string().max(80).optional(),
  cta: PageActionButtonSchema.optional(),
});

export const PageMarkdownBlockSchema = z.object({
  type: z.literal("markdown"),
  eyebrow: z.string().max(100).optional(),
  title: z.string().max(200).optional(),
  headingTag: PageHeadingTagSchema.optional(),
  maxWidth: z.enum(["narrow", "wide"]).default("narrow"),
  content: z.string().min(1).max(50000),
});

export const PageStatsBlockSchema = z.object({
  type: z.literal("stats"),
  eyebrow: z.string().max(100).optional(),
  title: z.string().max(200).optional(),
  headingTag: PageHeadingTagSchema.optional(),
  columns: z.number().int().min(2).max(4).default(3),
  items: z
    .array(
      z.object({
        value: z.string().min(1),
        suffix: z.string().default(""),
        label: z.string().min(1),
        description: z.string().max(240).optional(),
      })
    )
    .min(1),
});

export const PageCardsBlockSchema = z.object({
  type: z.literal("cards"),
  eyebrow: z.string().max(100).optional(),
  title: z.string().max(200).optional(),
  headingTag: PageHeadingTagSchema.optional(),
  description: z.string().max(600).optional(),
  columns: z.number().int().min(1).max(3).default(3),
  items: z
    .array(
      z.object({
        badge: z.string().max(60).optional(),
        title: z.string().min(1).max(160),
        body: z.string().min(1).max(1000),
        image: SafeHrefOrPathSchema.optional().nullable(),
        iconName: PageIconSchema.optional(),
        tag: z.string().max(60).optional(),
        href: SafeActionHrefSchema.optional().nullable(),
        ctaLabel: z.string().max(60).optional(),
        bullets: z.array(z.string().min(1)).optional(),
      })
    )
    .min(1),
});

export const PagePricingBlockSchema = z.object({
  type: z.literal("pricing"),
  eyebrow: z.string().max(100).optional(),
  title: z.string().max(200).optional(),
  headingTag: PageHeadingTagSchema.optional(),
  description: z.string().max(600).optional(),
  tiers: z
    .array(
      z.object({
        name: z.string().min(1).max(100),
        badge: z.string().max(60).optional(),
        price: z.string().min(1).max(60),
        period: z.string().max(60).optional(),
        description: z.string().min(1).max(400),
        features: z.array(z.string().min(1)).min(1),
        ctaLabel: z.string().min(1).max(60).default("Get Started"),
        ctaUrl: SafeActionHrefSchema.default("#audit"),
        highlighted: z.boolean().default(false),
      })
    )
    .min(1),
});

export const PageStepsBlockSchema = z.object({
  type: z.literal("steps"),
  eyebrow: z.string().max(100).optional(),
  title: z.string().max(200).optional(),
  headingTag: PageHeadingTagSchema.optional(),
  description: z.string().max(600).optional(),
  items: z
    .array(
      z.object({
        number: z.string().min(1).max(20),
        title: z.string().min(1).max(160),
        body: z.string().min(1).max(800),
        tags: z.array(z.string().min(1)).optional(),
      })
    )
    .min(1),
});

export const PageFaqsBlockSchema = z.object({
  type: z.literal("faqs"),
  eyebrow: z.string().max(100).optional(),
  title: z.string().max(200).optional(),
  headingTag: PageHeadingTagSchema.optional(),
  items: z.array(ServiceFaqSchema).min(1),
});

export const PageGalleryBlockSchema = z.object({
  type: z.literal("gallery"),
  eyebrow: z.string().max(100).optional(),
  title: z.string().max(200).optional(),
  headingTag: PageHeadingTagSchema.optional(),
  columns: z.number().int().min(1).max(3).default(2),
  items: z
    .array(
      z.object({
        src: SafeHrefOrPathSchema,
        alt: z.string().min(1),
        caption: z.string().max(160).optional(),
        href: SafeActionHrefSchema.optional().nullable(),
      })
    )
    .min(1),
});

export const PageSplitBlockSchema = z.object({
  type: z.literal("split"),
  imagePosition: z.enum(["left", "right"]).default("right"),
  eyebrow: z.string().max(100).optional(),
  title: z.string().min(1).max(200),
  headingTag: PageHeadingTagSchema.optional(),
  body: z.string().min(1).max(2000),
  bullets: z.array(z.string().min(1)).optional(),
  image: SafeHrefOrPathSchema,
  imageAlt: z.string().max(160).optional(),
  cta: PageActionButtonSchema.optional(),
});

export const PageCtaBlockSchema = z.object({
  type: z.literal("cta"),
  eyebrow: z.string().max(100).optional(),
  title: z.string().min(1).max(200),
  headingTag: PageHeadingTagSchema.optional(),
  description: z.string().max(600).optional(),
  primaryCta: PageActionButtonSchema,
  secondaryCta: PageActionButtonSchema.optional(),
});

export const CustomFormFieldSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1)
    .max(60)
    .regex(/^[a-zA-Z][a-zA-Z0-9_-]*$/, "Field name must be alphanumeric/underscore"),
  label: z.string().min(1).max(120),
  type: z
    .enum(["text", "email", "tel", "url", "textarea", "select", "checkbox"])
    .default("text"),
  placeholder: z.string().max(160).optional(),
  required: z.boolean().default(false),
  options: z.array(z.string().min(1)).max(40).optional(),
});

export type CustomFormField = z.infer<typeof CustomFormFieldSchema>;

export const PageFormBlockSchema = z.object({
  type: z.literal("form"),
  variant: z.enum(["contact", "newsletter", "audit", "custom"]).default("contact"),
  eyebrow: z.string().max(100).optional(),
  title: z.string().max(200).optional(),
  headingTag: PageHeadingTagSchema.optional(),
  description: z.string().max(600).optional(),
  formTitle: z.string().max(120).optional(),
  fields: z.array(CustomFormFieldSchema).max(20).optional(),
  submitLabel: z.string().max(60).optional(),
  successTitle: z.string().max(160).optional(),
  successMessage: z.string().max(400).optional(),
});

export const PageVideoBlockSchema = z.object({
  type: z.literal("video"),
  eyebrow: z.string().max(100).optional(),
  title: z.string().max(200).optional(),
  headingTag: PageHeadingTagSchema.optional(),
  description: z.string().max(600).optional(),
  videoUrl: SafeVideoUrlSchema,
  posterImage: SafeHrefOrPathSchema.optional().nullable(),
  caption: z.string().max(200).optional(),
  autoplayMuted: z.boolean().default(false),
});

export const PageTestimonialsBlockSchema = z.object({
  type: z.literal("testimonials"),
  eyebrow: z.string().max(100).optional(),
  title: z.string().max(200).optional(),
  headingTag: PageHeadingTagSchema.optional(),
  description: z.string().max(600).optional(),
  columns: z.number().int().min(1).max(3).default(3),
  items: z
    .array(
      z.object({
        quote: z.string().min(5).max(800),
        author: z.string().min(1).max(100),
        role: z.string().max(120).optional(),
        company: z.string().max(120).optional(),
        metricBadge: z.string().max(60).optional(),
        avatar: SafeHrefOrPathSchema.optional().nullable(),
      })
    )
    .min(1),
});

export const PageComparisonBlockSchema = z.object({
  type: z.literal("comparison"),
  eyebrow: z.string().max(100).optional(),
  title: z.string().max(200).optional(),
  headingTag: PageHeadingTagSchema.optional(),
  description: z.string().max(600).optional(),
  leftLabel: z.string().min(1).max(80).default("Without Jarwix"),
  rightLabel: z.string().min(1).max(80).default("With Jarwix"),
  rows: z
    .array(
      z.object({
        feature: z.string().min(1).max(160),
        leftValue: z.string().min(1).max(160),
        rightValue: z.string().min(1).max(160),
        highlightRight: z.boolean().default(true),
      })
    )
    .min(1),
});

export const PageCountdownBlockSchema = z.object({
  type: z.literal("countdown"),
  eyebrow: z.string().max(100).optional(),
  title: z.string().min(1).max(200),
  headingTag: PageHeadingTagSchema.optional(),
  description: z.string().max(600).optional(),
  targetIso: z.string().trim().datetime({ offset: true }),
  expiredLabel: z.string().max(160).default("This offer window has ended."),
  cta: PageActionButtonSchema.optional(),
});

export const PageEmbedBlockSchema = z.object({
  type: z.literal("embed"),
  eyebrow: z.string().max(100).optional(),
  title: z.string().max(200).optional(),
  headingTag: PageHeadingTagSchema.optional(),
  description: z.string().max(600).optional(),
  embedUrl: SafeEmbedUrlSchema,
  height: z.number().int().min(320).max(1200).default(680),
});

export const PageBlockSchema = z.discriminatedUnion("type", [
  PageHeroBlockSchema,
  PageAlertBlockSchema,
  PageMarkdownBlockSchema,
  PageStatsBlockSchema,
  PageCardsBlockSchema,
  PagePricingBlockSchema,
  PageStepsBlockSchema,
  PageFaqsBlockSchema,
  PageGalleryBlockSchema,
  PageSplitBlockSchema,
  PageCtaBlockSchema,
  PageFormBlockSchema,
  PageVideoBlockSchema,
  PageTestimonialsBlockSchema,
  PageComparisonBlockSchema,
  PageCountdownBlockSchema,
  PageEmbedBlockSchema,
]);

export type PageBlock = z.infer<typeof PageBlockSchema>;

/** Returns true when a custom-page block will actually render a visible heading element. */
export function blockHasRenderableHeading(block: PageBlock): boolean {
  switch (block.type) {
    case "hero":
      return block.headingLines.some((line) => line.trim().length > 0);
    case "alert":
    case "split":
    case "cta":
    case "countdown":
    case "markdown":
    case "stats":
    case "cards":
    case "pricing":
    case "steps":
    case "faqs":
    case "gallery":
    case "form":
    case "video":
    case "testimonials":
    case "comparison":
    case "embed":
      return Boolean(block.title?.trim());
    default:
      return false;
  }
}

/**
 * Resolves semantic heading levels (`h1`/`h2`/`h3`) across CustomPage blocks:
 * respects explicit `block.headingTag`, keeps the first hero (or first titled block
 * when no hero exists) as `h1`, and demotes extra un-overridden heroes to `h2`.
 */
export function resolveCustomPageHeadingTags(blocks: PageBlock[]): PageHeadingTag[] {
  const hasExplicitH1 = blocks.some(
    (block) => "headingTag" in block && block.headingTag === "h1"
  );
  const hasAnyHero = blocks.some((block) => block.type === "hero");
  let autoH1Assigned = false;

  return blocks.map((block) => {
    const explicitTag =
      "headingTag" in block
        ? (block.headingTag as PageHeadingTag | undefined)
        : undefined;
    if (explicitTag) return explicitTag;

    if (block.type === "hero") {
      if (!hasExplicitH1 && !autoH1Assigned) {
        autoH1Assigned = true;
        return "h1";
      }
      return "h2";
    }

    if (
      !hasExplicitH1 &&
      !hasAnyHero &&
      !autoH1Assigned &&
      blockHasRenderableHeading(block)
    ) {
      autoH1Assigned = true;
      return "h1";
    }

    return "h2";
  });
}

export const CustomPageSlugSchema = z
  .string()
  .trim()
  .min(2)
  .max(160)
  .regex(
    /^[a-z0-9-]+(\/[a-z0-9-]+)*$/,
    "Slug must be lowercase hyphenated segments separated by '/' (e.g. 'notification' or 'offers/black-friday')"
  )
  .refine((slug) => !RESERVED_COLLECTION_SLUGS.has(slug.split("/")[0]), {
    message: "First URL segment is reserved by a built-in website route",
  });

export const CustomPageSchema = z.object({
  slug: CustomPageSlugSchema,
  title: z.string().min(1).max(160),
  subtitle: z.string().max(400).optional().nullable(),
  sections: z.array(PageBlockSchema).min(1),
  showInNav: z.boolean().default(false),
  showInFooter: z.boolean().default(false),
  navLabel: z.string().max(60).optional().nullable(),
  sortOrder: z.number().int().default(0),
  showAuditFooterBanner: z.boolean().default(false),
  seoTitle: z.string().max(160).optional().nullable(),
  seoDescription: z.string().max(320).optional().nullable(),
  ogImage: SafeHrefOrPathSchema.optional().nullable(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
  publishedAt: IsoDatetimeOptionalSchema,
});

export type CustomPageInput = z.infer<typeof CustomPageSchema>;

export const SitemapFrequencySchema = z.enum([
  "always",
  "hourly",
  "daily",
  "weekly",
  "monthly",
  "yearly",
  "never",
]);

export const JsonLdTypeSchema = z.enum([
  "WebPage",
  "AboutPage",
  "ContactPage",
  "CollectionPage",
  "Service",
  "Article",
  "Product",
  "FAQPage",
]);

export const SeoRoutePathSchema = z
  .string()
  .trim()
  .min(1)
  .max(200)
  .refine(
    (p) => p === "/" || /^\/[a-z0-9-]+(\/[a-z0-9-]+)*$/.test(p),
    "Path must be '/' or lowercase segments starting with '/' (e.g. '/about' or '/services/web-seo')"
  )
  .refine(
    (p) => !p.startsWith("/api") && !p.startsWith("/preview") && !p.startsWith("/_next"),
    "Cannot set SEO overrides on /api, /preview, or /_next"
  );

export const SeoOverrideSchema = z.object({
  path: SeoRoutePathSchema,
  seoTitle: z.string().max(160).optional().nullable(),
  seoDescription: z.string().max(320).optional().nullable(),
  canonicalUrl: SafeHrefOrPathSchema.optional().nullable(),
  noIndex: z.boolean().default(false),
  noFollow: z.boolean().default(false),
  ogImage: SafeHrefOrPathSchema.optional().nullable(),
  parentPath: SeoRoutePathSchema.optional().nullable(),
  breadcrumbLabel: z.string().max(80).optional().nullable(),
  showBreadcrumbs: z.boolean().default(false),
  sitemapPriority: z.number().min(0).max(1).optional().nullable(),
  changeFrequency: SitemapFrequencySchema.optional().nullable(),
  excludeFromSitemap: z.boolean().default(false),
  jsonLdType: JsonLdTypeSchema.optional().nullable(),
});

export type SeoOverrideInput = z.infer<typeof SeoOverrideSchema>;

export const RedirectSchema = z.object({
  source: z
    .string()
    .trim()
    .min(2)
    .max(200)
    .regex(
      /^\/[a-z0-9-]+(\/[a-z0-9-]+)*$/,
      "Source path must start with '/' and use lowercase segments (e.g. '/old-offer')"
    )
    .refine(
      (s) => !s.startsWith("/api") && !s.startsWith("/preview") && !s.startsWith("/_next"),
      "Cannot create a redirect from /api, /preview, or /_next"
    ),
  destination: SafeHrefOrPathSchema,
  permanent: z.boolean().default(true),
  active: z.boolean().default(true),
});

export type RedirectInput = z.infer<typeof RedirectSchema>;

export const LegalPageSchema = z.object({
  title: z.string().min(1),
  eyebrow: z.string().min(1),
  lastUpdated: z.string().min(1),
  intro: z.string().min(1),
  sections: z
    .array(
      z.object({
        heading: z.string().min(1),
        body: z.string().min(1),
      })
    )
    .min(1),
});

export const SECTION_REGISTRY = {
  "site.seo": {
    title: "Global — SEO, Metadata, OpenGraph & GTM",
    schema: SiteSeoSchema,
    paths: [...PUBLIC_ROUTES],
  },
  "site.theme": {
    title: "Global — Colors, Container Width & Loader Theme",
    schema: SiteThemeSchema,
    paths: [...PUBLIC_ROUTES],
  },
  "site.announcement": {
    title: "Global — Top Announcement & Notification Banner",
    schema: SiteAnnouncementSchema,
    paths: [...PUBLIC_ROUTES],
  },
  "site.nav": {
    title: "Global — Header & Navigation Bar",
    schema: SiteNavSchema,
    paths: [...PUBLIC_ROUTES],
  },
  "site.footer": {
    title: "Global — Site Footer & Newsletter",
    schema: SiteFooterSchema,
    paths: [...PUBLIC_ROUTES],
  },
  "home.layout": {
    title: "Home — Section Ordering & Visibility",
    schema: HomeLayoutSchema,
    paths: ["/"],
  },
  "home.hero": {
    title: "Home — Hero Section",
    schema: HomeHeroSchema,
    paths: ["/"],
  },
  "home.work": {
    title: "Home — Interactive 3x3 Work Showcase",
    schema: HomeWorkSchema,
    paths: ["/"],
  },
  "home.ticker": {
    title: "Home — Marquee Ticker",
    schema: HomeTickerSchema,
    paths: ["/"],
  },
  "home.bento": {
    title: "Home — Bento Gallery & Showcase Cards",
    schema: HomeBentoSchema,
    paths: ["/"],
  },
  "home.statement": {
    title: "Home — Kinetic Scroll Statement",
    schema: HomeStatementSchema,
    paths: ["/"],
  },
  "home.services": {
    title: "Home — Services Section Header",
    schema: HomeServicesSectionSchema,
    paths: ["/"],
  },
  "home.about": {
    title: "Home — About Section",
    schema: HomeAboutSchema,
    paths: ["/"],
  },
  "home.process": {
    title: "Home — Process Section",
    schema: HomeProcessSchema,
    paths: ["/"],
  },
  "home.audit": {
    title: "Global / Home — Growth Audit CTA & Vortex",
    schema: HomeAuditSchema,
    paths: [...PUBLIC_ROUTES],
  },
  "home.contact": {
    title: "Home & Contact — Contact Details & Form",
    schema: HomeContactSchema,
    paths: ["/", "/contact"],
  },
  "about.page": {
    title: "About Page Content",
    schema: AboutPageSchema,
    paths: ["/about"],
  },
  "services.hero": {
    title: "Services Overview Hero",
    schema: ServicesHeroSchema,
    paths: ["/services"],
  },
  "services.page": {
    title: "Services & Detail Template Copy",
    schema: ServicesPageSchema,
    paths: ["/services"],
  },
  "portfolio.page": {
    title: "Portfolio Page Copy & Empty State",
    schema: PortfolioPageSchema,
    paths: ["/portfolio"],
  },
  "blog.page": {
    title: "Blog Page Copy & Empty State",
    schema: BlogPageSchema,
    paths: ["/blog"],
  },
  "notfound.page": {
    title: "404 Not Found Page",
    schema: NotFoundPageSchema,
    paths: ["/"],
  },
  "legal.privacy": {
    title: "Privacy Policy",
    schema: LegalPageSchema,
    paths: ["/privacy"],
  },
  "legal.terms": {
    title: "Terms of Service",
    schema: LegalPageSchema,
    paths: ["/terms"],
  },
  "legal.cookies": {
    title: "Cookie Policy",
    schema: LegalPageSchema,
    paths: ["/cookies"],
  },
} as const;

export type SiteSectionKey = keyof typeof SECTION_REGISTRY;

export type SiteSectionMap = {
  [K in SiteSectionKey]: z.infer<(typeof SECTION_REGISTRY)[K]["schema"]>;
};
