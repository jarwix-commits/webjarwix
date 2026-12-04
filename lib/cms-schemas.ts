import { z } from "zod";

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
  heroImage: z.string().min(1),
  cardImage: z.string().min(1),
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
  tagline: z.string().min(1),
  description: z.string().min(1),
  ctaLabel: z.string().min(1),
  videoUrl: z.string().url(),
});

export const HomeTickerSchema = z.object({
  items: z.array(z.string().min(1)).min(1),
  speed: z.number().positive().default(28),
});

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
  spotlightImage: z.string().min(1),
});

export const StatItemSchema = z.object({
  value: z.string().min(1),
  suffix: z.string().default(""),
  label: z.string().min(1),
});

export const HomeAboutSchema = z.object({
  label: z.string().min(1),
  headingLines: z.array(z.string().min(1)).min(1),
  stats: z.array(StatItemSchema).min(1),
  body: z.string().min(1),
  pillars: z.array(ServiceFeatureSchema).min(1),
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
  backgroundImage: z.string().min(1),
  steps: z.array(ProcessStepSchema).min(1),
});

export const HomeAuditSchema = z.object({
  badge: z.string().min(1),
  headingLines: z.array(z.string().min(1)).min(1),
  description: z.string().min(1),
  ctaLabel: z.string().min(1),
  scheduleLabel: z.string().min(1),
  scheduleUrl: z.string().url(),
});

export const SocialLinkSchema = z.object({
  label: z.string().min(1),
  href: z.string().url(),
});

export const HomeContactSchema = z.object({
  label: z.string().min(1),
  headingLines: z.array(z.string().min(1)).min(1),
  email: z.string().email(),
  addressLines: z.array(z.string().min(1)).min(1),
  scheduleUrl: z.string().url(),
  socials: z.array(SocialLinkSchema),
});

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
});

export const ServicesHeroSchema = z.object({
  label: z.string().min(1),
  headingLines: z.array(z.string().min(1)).min(1),
  description: z.string().min(1),
  primaryCtaLabel: z.string().min(1),
  secondaryCtaLabel: z.string().min(1),
  heroImage: z.string().min(1),
});

export const SiteFooterSchema = z.object({
  description: z.string().min(1),
  tagline: z.string().min(1),
  copyright: z.string().min(1),
  socials: z.array(SocialLinkSchema),
  policies: z.array(
    z.object({
      label: z.string().min(1),
      href: z.string().min(1),
    })
  ),
});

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
  "home.hero": {
    title: "Home — Hero Section",
    schema: HomeHeroSchema,
    paths: ["/"],
  },
  "home.ticker": {
    title: "Home — Marquee Ticker",
    schema: HomeTickerSchema,
    paths: ["/"],
  },
  "home.bento": {
    title: "Home — Bento Gallery",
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
    title: "Home — Audit CTA & Vortex",
    schema: HomeAuditSchema,
    paths: ["/"],
  },
  "home.contact": {
    title: "Home — Contact Section",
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
  "site.footer": {
    title: "Global Site Footer",
    schema: SiteFooterSchema,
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
