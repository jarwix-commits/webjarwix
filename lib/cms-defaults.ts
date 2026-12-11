import {
  DEFAULT_ABOUT_GALLERY_ITEMS,
  DEFAULT_BENTO_SHOWCASE_CARDS,
  DEFAULT_FOOTER_NAV_LINKS,
  DEFAULT_HOME_ABOUT_IMAGES,
  DEFAULT_HOME_LAYOUT_SECTIONS,
  type ServiceContent,
  type SiteSectionMap,
} from "./cms-schemas";

export const DEFAULT_SERVICES: ServiceContent[] = [
  {
    slug: "digital-marketing",
    number: "01",
    title: "Digital Marketing & Advertising",
    tagline: "Performance-led. Results-obsessed.",
    description:
      "We run AI-powered campaigns across every major channel — social, search, email, and messaging — designed to generate leads, reduce cost-per-acquisition, and compound results over time.",
    iconName: "megaphone",
    color: "#FF5A1F",
    heroImage:
      "/generated_image/webp/lone-figure-standing-on-a-dark-floating-rock-island-in-deep-space-holding-a-glowing-tablet.webp",
    cardImage:
      "/generated_image/webp/lone-marketer-on-dark-floating-island-single-tablet-glowing-amber-vast-dark-space-one-beam-of-light-upward-isometric-aerial-minimal.webp",
    homeItems: [
      "Social media strategy & management",
      "Meta, Google & YouTube ads",
      "Email & WhatsApp marketing",
      "Multi-channel ad management",
    ],
    offerings: [
      "Social media strategy & management",
      "Meta, Google & YouTube ads",
      "Email & WhatsApp automation",
      "Remarketing & retargeting",
      "Analytics & reporting",
    ],
    overviewStat: { value: "3.2×", label: "Average ROAS improvement" },
    what: [
      {
        title: "Social Media Marketing",
        body: "Platform-native content strategy, community management, and performance analytics for Instagram, LinkedIn, Facebook, and X.",
      },
      {
        title: "Paid Advertising",
        body: "Meta, Google, and YouTube campaigns with conversion-optimised creatives, audience segmentation, and continuous A/B testing.",
      },
      {
        title: "Email Marketing",
        body: "Automated drip sequences, newsletter design, segmentation, and lifecycle campaigns that turn subscribers into buyers.",
      },
      {
        title: "WhatsApp Marketing",
        body: "WhatsApp Business API integration, broadcast campaigns, two-way automation, and personalised outreach at scale.",
      },
      {
        title: "Remarketing",
        body: "Full-funnel retargeting across display, social, and search to recapture warm audiences and reduce abandoned funnels.",
      },
      {
        title: "Analytics & Reporting",
        body: "Real-time dashboards, weekly performance reports, and data-backed recommendations to continuously improve ROI.",
      },
    ],
    includes: [
      "Full platform setup & account audit",
      "Content calendar & creative briefs",
      "Ad copy + creatives (static & video)",
      "Audience research & persona mapping",
      "Campaign build, launch & monitoring",
      "A/B testing & conversion optimisation",
      "Monthly performance reports",
      "WhatsApp & email automation flows",
      "Retargeting pixel setup & management",
      "Weekly check-in calls",
    ],
    results: [
      { value: "3.2×", label: "Average ROAS improvement" },
      { value: "↓41%", label: "Cost per lead reduction" },
      { value: "↑180%", label: "Organic reach growth" },
    ],
    faqs: [
      {
        q: "How soon will I see results from paid ads?",
        a: "Most clients see measurable improvements within the first 2–4 weeks as we gather data and optimise. Meaningful ROAS typically stabilises by week 6–8.",
      },
      {
        q: "Do you handle creative production?",
        a: "Yes. Our in-house team produces all ad creatives — static graphics, short-form videos, and carousel content — tailored to each platform.",
      },
      {
        q: "Which ad platforms do you manage?",
        a: "Meta (Facebook & Instagram), Google Ads (Search, Display, YouTube), and LinkedIn Ads. We can also manage TikTok and Pinterest on request.",
      },
      {
        q: "What's the minimum ad budget you recommend?",
        a: "We generally recommend a minimum of $500–$1,000/month in ad spend to generate enough data for meaningful optimisation. Higher budgets scale results faster.",
      },
    ],
    seoTitle: "Digital Marketing & Advertising — Jarwix",
    seoDescription:
      "AI-powered social media, Meta & Google ads, email and WhatsApp campaigns built for measurable growth. Jarwix digital marketing services.",
    sortOrder: 1,
    published: true,
  },
  {
    slug: "web-seo",
    number: "02",
    title: "Web & SEO Solutions",
    tagline: "Built for speed. Ranked for growth.",
    description:
      "We design and develop high-performance websites that convert visitors into customers, then optimise them to rank on page one. Every site we build is fast, accessible, and engineered for leads.",
    iconName: "global",
    color: "#FF5A1F",
    heroImage:
      "/generated_image/webp/single-glowing-wireframe-structure-rising-from-dark-ocean-one-tiny-figure-beside-it-amber-light-vast-empty-sky-cinematic-aerial.webp",
    cardImage:
      "/generated_image/webp/single-glowing-wireframe-structure-rising-from-dark-ocean-one-tiny-figure-beside-it-amber-light-vast-empty-sky-cinematic-aerial.webp",
    homeItems: [
      "Website design & development",
      "Local & technical SEO audits",
      "Conversion rate optimization",
      "Landing pages & sales funnels",
    ],
    offerings: [
      "Website design & development",
      "Local & technical SEO audits",
      "Conversion rate optimisation",
      "Landing pages & sales funnels",
      "Core Web Vitals optimisation",
    ],
    overviewStat: { value: "↑320%", label: "Average organic traffic growth" },
    what: [
      {
        title: "Website Design & Development",
        body: "Custom landing pages, WordPress sites, and full web apps built with modern frameworks — pixel-perfect, mobile-first, and blazing fast.",
      },
      {
        title: "Local SEO",
        body: "Google Business Profile optimisation, local citations, and geo-targeted content strategies that put you at the top of local search results.",
      },
      {
        title: "Technical SEO",
        body: "Full site audits, Core Web Vitals optimisation, structured data, sitemap management, and crawl error resolution.",
      },
      {
        title: "On-Page Optimisation",
        body: "Keyword-rich content architecture, metadata, internal linking, and heading structure aligned to your target search intent.",
      },
      {
        title: "Conversion Rate Optimisation",
        body: "Heatmaps, session recordings, A/B test design, and UX improvements that turn more of your existing traffic into paying customers.",
      },
      {
        title: "Landing Pages & Funnels",
        body: "Standalone high-converting landing pages and sales funnels with integrated form capture, thank-you flows, and CRM hooks.",
      },
    ],
    includes: [
      "Discovery call & website brief",
      "Wireframes & design mockups",
      "Responsive development (mobile-first)",
      "CMS setup & content migration",
      "Technical SEO audit & fixes",
      "Keyword research & content map",
      "Google Search Console & Analytics setup",
      "Core Web Vitals optimisation",
      "Monthly SEO reporting",
      "1-month post-launch support",
    ],
    results: [
      { value: "↑320%", label: "Average organic traffic increase" },
      { value: "↑2.4×", label: "Conversion rate improvement" },
      { value: "<1.5s", label: "Average page load time" },
    ],
    faqs: [
      {
        q: "How long does a website project take?",
        a: "A standard landing page takes 1–2 weeks. A full website typically takes 3–6 weeks depending on scope, content readiness, and revision rounds.",
      },
      {
        q: "Do you build on WordPress or custom frameworks?",
        a: "Both. We build on WordPress for content-heavy sites needing easy editing, and Next.js/React for performance-critical or complex web applications.",
      },
      {
        q: "How long before SEO starts showing results?",
        a: "Technical and on-page fixes show up in 4–8 weeks. Ranking improvements from content and link building typically take 3–6 months of consistent effort.",
      },
      {
        q: "Will you handle the hosting and domain?",
        a: "We recommend hosting providers and can manage the full setup, or work within your existing infrastructure — whichever you prefer.",
      },
    ],
    seoTitle: "Web Design & SEO Solutions — Jarwix",
    seoDescription:
      "High-performance websites, local & technical SEO, and conversion rate optimisation built for ambitious businesses. Jarwix web & SEO services.",
    sortOrder: 2,
    published: true,
  },
  {
    slug: "creative-design",
    number: "03",
    title: "Creative & Brand Design",
    tagline: "Memorable brands. Scroll-stopping visuals.",
    description:
      "We create brand identities and visual systems that make ambitious businesses impossible to ignore — from logo and style guide through to motion graphics, social creatives, and pitch decks.",
    iconName: "pen-nib",
    color: "#FF5A1F",
    heroImage:
      "/generated_image/webp/artist-floating-in-dark-void-holding-single-glowing-color-palette-amber-light-minimal-composition-vast-empty-space.webp",
    cardImage:
      "/generated_image/webp/artist-standing-before-single-enormous-blank-canvas-glowing-amber-dark-studio-minimal.webp",
    homeItems: [
      "Logo & visual identity",
      "Brand strategy & style guides",
      "Social media graphics",
      "Motion graphics & explainer reels",
    ],
    offerings: [
      "Logo & visual identity",
      "Brand strategy & style guides",
      "Social media graphics",
      "Motion graphics & reels",
      "Pitch decks & presentations",
    ],
    overviewStat: { value: "100+", label: "Brands designed & launched" },
    what: [
      {
        title: "Branding & Identity",
        body: "Logo design, colour palette, typography system, and brand guidelines delivered as a production-ready style guide.",
      },
      {
        title: "Graphic Design",
        body: "Social media graphics, presentation design, marketing materials, print collateral, and ad creatives across all formats.",
      },
      {
        title: "Motion Graphics",
        body: "Animated logo reveals, Instagram Reels templates, explainer video animations, and branded short-form video content.",
      },
      {
        title: "Brand Strategy",
        body: "Positioning, messaging architecture, tone of voice, and competitive differentiation — the thinking behind the visuals.",
      },
      {
        title: "Social Media Templates",
        body: "Custom Canva or Figma template kits for every platform so your team can create on-brand content without a designer.",
      },
      {
        title: "Pitch Decks & Presentations",
        body: "Investor-ready pitch decks and sales presentations that communicate value with clarity and premium visual design.",
      },
    ],
    includes: [
      "Brand discovery & strategy session",
      "Logo (primary + alternate marks)",
      "Colour system & typography selection",
      "Brand guidelines document (PDF)",
      "Business card & letterhead design",
      "Social media profile graphics",
      "10 customisable social templates",
      "Animated logo (GIF + MP4)",
      "All files in production formats",
      "2 rounds of revisions included",
    ],
    results: [
      { value: "10×", label: "Brand recognition uplift" },
      { value: "↑65%", label: "Social engagement increase" },
      { value: "100%", label: "Clients reuse templates" },
    ],
    faqs: [
      {
        q: "How long does a full brand identity take?",
        a: "A complete brand identity project takes 2–4 weeks from kickoff to final delivery, including discovery, concepts, revisions, and file handover.",
      },
      {
        q: "Do you provide the source files?",
        a: "Yes. Every project includes full source files (Figma, AI, PSD) so you own the assets outright and can modify them freely.",
      },
      {
        q: "Can you refresh an existing brand rather than starting fresh?",
        a: "Absolutely. Brand refresh projects are common — we audit your existing assets and evolve them rather than replacing everything.",
      },
      {
        q: "What if I only need social media graphics?",
        a: "We offer standalone graphic design retainers and one-off project packages. You don't need a full brand project to work with us.",
      },
    ],
    seoTitle: "Creative & Brand Design — Jarwix",
    seoDescription:
      "Logo, visual identity, motion graphics, and brand strategy for ambitious businesses. Jarwix creative & brand design services.",
    sortOrder: 3,
    published: true,
  },
  {
    slug: "automation-ai",
    number: "04",
    title: "Automation & AI Integration",
    tagline: "Build once. Run forever.",
    description:
      "We map your business processes and replace manual, repetitive work with intelligent systems — CRM workflows, AI agents, WhatsApp automation, and end-to-end hyper-automation that compounds efficiency over time.",
    iconName: "robot",
    color: "#FF5A1F",
    heroImage:
      "/generated_image/webp/lone-engineer-in-dark-control-tower-single-holographic-display-glowing-amber-dark-city-below-minimal-cinematic-aerial.webp",
    cardImage:
      "/generated_image/webp/lone-robotic-arm-emerging-from-dark-void-single-glowing-amber.webp",
    homeItems: [
      "CRM & workflow automation",
      "AI agents for content & outreach",
      "WhatsApp broadcast automation",
      "Process mapping & hyper-automation",
    ],
    offerings: [
      "CRM & workflow automation",
      "AI agents for content & outreach",
      "WhatsApp broadcast automation",
      "Process mapping & hyper-automation",
      "Custom AI integrations",
    ],
    overviewStat: { value: "↓70%", label: "Reduction in manual work hours" },
    what: [
      {
        title: "CRM Automation",
        body: "Lead capture, scoring, assignment, and follow-up sequences automated inside HubSpot, Salesforce, GoHighLevel, or your existing CRM.",
      },
      {
        title: "AI Agents",
        body: "Custom AI agents for content generation, customer support, lead qualification, and automated outreach — built on modern LLMs and fine-tuned to your brand.",
      },
      {
        title: "WhatsApp Automation",
        body: "WhatsApp Business API integration with automated broadcasts, drip sequences, chatbots, and two-way conversation management.",
      },
      {
        title: "Spreadsheet & Data Automation",
        body: "Automated data pipelines, reporting dashboards, and workflow triggers connecting your spreadsheets to every tool in your stack.",
      },
      {
        title: "Process Mapping",
        body: "End-to-end documentation of your business processes, identifying automation opportunities and bottlenecks before any build begins.",
      },
      {
        title: "System Integration",
        body: "Connect your CRM, email platform, ads manager, e-commerce store, and analytics into one unified, automated data flow.",
      },
    ],
    includes: [
      "Process audit & automation map",
      "CRM setup or migration",
      "Automated lead capture flows",
      "Email & WhatsApp drip sequences",
      "AI agent design & deployment",
      "Zapier / Make scenario builds",
      "Google Sheets data automation",
      "Performance analytics dashboard",
      "Team training & documentation",
      "30-day post-launch monitoring",
    ],
    results: [
      { value: "↓70%", label: "Manual task reduction" },
      { value: "24/7", label: "Systems run without staff" },
      { value: "↑4×", label: "Lead follow-up speed" },
    ],
    faqs: [
      {
        q: "What tools do you build automations on?",
        a: "We work with Zapier, Make (Integromat), n8n, and custom API integrations. For AI agents we use OpenAI, Anthropic, and fine-tuned open-source models.",
      },
      {
        q: "Do I need technical knowledge to use the systems you build?",
        a: "No. We design everything to be operated by non-technical staff and provide full training, documentation, and a 30-day support window after launch.",
      },
      {
        q: "How long does an automation project take?",
        a: "Simple workflow automations take 1–2 weeks. Complex multi-system integrations or AI agent deployments typically take 3–6 weeks.",
      },
      {
        q: "Can you automate my WhatsApp customer support?",
        a: "Yes. We build WhatsApp chatbots that handle FAQs, qualify leads, book appointments, and escalate to human agents — all within WhatsApp Business API.",
      },
    ],
    seoTitle: "Automation & AI Integration — Jarwix",
    seoDescription:
      "CRM automation, AI agents, WhatsApp broadcasts, and process mapping for ambitious businesses. Jarwix automation & AI services.",
    sortOrder: 4,
    published: true,
  },
];

export const DEFAULT_SECTIONS: SiteSectionMap = {
  "site.seo": {
    siteName: "Jarwix",
    defaultTitle: "Jarwix — AI-Powered Growth Agency",
    defaultDescription:
      "AI-powered growth agency helping ambitious businesses worldwide dominate online — through marketing, automation, and web systems built for results.",
    ogHeadline: "AI-Powered Growth Agency for Ambitious Businesses",
    ogTagline: "Marketing • Web • Automation",
    ogLogoPath: "/logo.png",
    gtmId: "GTM-NSVBNMQM",
    pages: {
      about: {
        title: "About Us — Jarwix",
        description:
          "Know more about Jarwix, an AI-powered growth agency built for ambitious businesses across the US, UK, and India. Discover our mission, values, and journey.",
      },
      services: {
        title: "Services — Jarwix",
        description:
          "AI-powered growth services: digital marketing, web & SEO, creative design, and automation & AI. Built for ambitious brands in the US, UK, and India.",
      },
      portfolio: {
        title: "Portfolio — Jarwix",
        description:
          "Explore our selected case studies and recent work building AI-powered growth engines.",
      },
      blog: {
        title: "Blog — Jarwix",
        description:
          "AI-powered growth playbooks, marketing automation strategies, and web engineering notes from the Jarwix team.",
      },
      contact: {
        title: "Contact — Jarwix",
        description: "Get in touch with Jarwix to build your growth engine.",
      },
      privacy: {
        title: "Privacy Policy — Jarwix",
        description: "Jarwix privacy policy and data handling practices.",
      },
      terms: {
        title: "Terms of Service — Jarwix",
        description:
          "Terms of Service governing use of Jarwix services and website.",
      },
      cookies: {
        title: "Cookie Policy — Jarwix",
        description: "Jarwix cookie usage and browser control guide.",
      },
    },
  },
  "site.theme": {
    accentColor: "#FF5A1F",
    backgroundColor: "#0E0E0E",
    surfaceColor: "#121212",
    textColor: "#FFF5F0",
    maxWidthPx: 1440,
    displayHeadingUppercase: true,
    showLoader: true,
    loaderTagline: "Elevate with AI.",
  },
  "site.announcement": {
    enabled: false,
    tone: "accent",
    badge: "New",
    text: "Book a complimentary 30-minute AI growth audit this week.",
    linkLabel: "Claim Audit →",
    linkHref: "#audit",
    dismissible: true,
    startsAt: null,
    endsAt: null,
  },
  "site.nav": {
    brandName: "JARWIX",
    logoImage: "/logo.svg",
    links: [
      { label: "Services", href: "/services" },
      { label: "Portfolio", href: "/portfolio" },
      { label: "Blog", href: "/blog" },
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
    ],
    ctaLabel: "Free Audit",
    contactEmail: "info@jarwix.com",
    motionToggleLabel: "Reduce Motion",
  },
  "home.layout": {
    sections: DEFAULT_HOME_LAYOUT_SECTIONS,
  },
  "home.hero": {
    brandName: "JARWIX",
    h1: "JARWIX",
    tagline: "Elevate With AI.",
    description:
      "AI-powered growth agency helping ambitious businesses worldwide dominate online — through marketing, automation, and web systems built for results.",
    ctaLabel: "Claim Free Audit",
    videoUrl:
      "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260405_170732_8a9ccda6-5cff-4628-b164-059c500a2b41.mp4",
  },
  "home.work": {
    eyebrow: "Our work",
    brandTitle: "Jarwix",
    subtitle: "Growth. By design.",
    cells: [
      {
        src: "/generated_image/webp/data-sphere.webp",
        label: "Analytics",
        featured: false,
      },
      {
        src: "/generated_image/webp/lone-figure-holding-single-glowing-megaphone-dark-background-amber-beam-of-light-minimal.webp",
        label: "Digital Campaigns",
        featured: false,
      },
      {
        src: "/generated_image/webp/three-figures-around-one-lit-table-on-cliff-top-dark-sky-amber-glow-minimal.webp",
        label: "Team Strategy",
        featured: false,
      },
      {
        src: "/generated_image/webp/single-glowing-letterform-carved-in-dark-stone-wall-amber-backlight-vast-empty-space.webp",
        label: "Brand Design",
        featured: false,
      },
      {
        src: "/generated_image/webp/lone engineer on dark hilltop, single massive glowing machine rising behind them, amber and gold light, epic scale, vast sky, isometric aerial.webp",
        fgSrc:
          "/generated_image/webp/lone-engineer-on-dark-hilltop-single-massive-glowing-machine-rising-behind-them-amber-and-gold-light-epic-scale-vast-sky-isometric-aerial-Topaz-Gigapixel.webp",
        label: "Growth Engine",
        featured: true,
      },
      {
        src: "/generated_image/webp/lone-figure-at-single-illuminated-war-table-in-dark-room-amber-light-deep-shadows.webp",
        label: "Campaign Planning",
        featured: false,
      },
      {
        src: "/generated_image/webp/single-robot-hand-reaching-toward-one-point-of-amber-light-in-dark-void-minimal.webp",
        label: "AI Automation",
        featured: false,
      },
      {
        src: "/generated_image/webp/tiny-person-floating-in-dark-galaxy-of-sparse-amber-light-particles-minimal-vast-space.webp",
        label: "Data & Insights",
        featured: false,
      },
      {
        src: "/generated_image/webp/artist-standing-before-single-enormous-blank-canvas-glowing-amber-dark-studio-minimal.webp",
        label: "Creative Direction",
        featured: false,
      },
    ],
  },
  "home.ticker": {
    items: [
      "Digital Marketing",
      "★",
      "Web & SEO",
      "★",
      "Creative Design",
      "★",
      "Automation & AI",
      "★",
      "Growth Strategy",
      "★",
      "Brand Identity",
      "★",
      "Performance Ads",
      "★",
      "CRM Automation",
      "★",
    ],
    speed: 28,
  },
  "home.bento": {
    label: "Everything we build",
    headingWords: ["Growth.", "By design.", "By data."],
    approachTag: "Approach",
    approachTitle: "AI-First Strategy",
    approachSubtitle: "Built for results",
    reachTag: "Reach",
    reachTitle: "Global Markets",
    reachSubtitle: "US · UK · India",
    alwaysOnTitle: "Always On",
    alwaysOnSubtitle: "Systems running",
    ctaHeadline: "Elevate with AI.",
    ctaLabel: "See all services",
    showcaseCards: DEFAULT_BENTO_SHOWCASE_CARDS,
  },
  "home.statement": {
    text: "Growth by design and data.",
    accentWords: ["design", "data."],
  },
  "home.services": {
    label: "What we do",
    headingWords: ["Growth", "services", "built for", "bold teams."],
    spotlightLabel: "AI-Powered Growth",
    spotlightTitle: "Your growth engine. Running 24/7.",
    spotlightImage:
      "/generated_image/webp/tiny-figure-seated-at-a-single-glowing-screen-on-a-dark.webp",
    cardCtaLabel: "Learn more",
  },
  "home.about": {
    label: "Who we are",
    headingLines: ["We are Jarwix,", "an AI-powered", "growth agency."],
    stats: [
      { value: "AI-First", suffix: "", label: "Strategy & execution" },
      { value: "Global", suffix: "", label: "Markets: US · UK · India" },
      { value: "Scalable", suffix: "", label: "Marketing + Web + AI" },
    ],
    body: "We are Jarwix — an AI-powered growth agency built for ambitious businesses across the US, UK, and India. We combine engineering precision with marketing intuition to build full-stack growth systems. From AI-powered ad campaigns to fully automated workflows, we deliver results that scale. No jargon. No inflated fees. Just outcomes that speak for themselves.",
    pillars: [
      {
        title: "Collaborative Specialists",
        body: "Marketers, designers, and builders who plug in as an extension of your team — not a vendor.",
      },
      {
        title: "Custom Roadmaps",
        body: "Sprints shaped around your goals, audiences, and in-house capabilities. No generic playbooks.",
      },
      {
        title: "Outcome Planning",
        body: "Clear success metrics, feedback loops, and retros built into every engagement from day one.",
      },
    ],
    ctaLabel: "More about us",
    ctaHref: "/about",
    galleryImages: DEFAULT_HOME_ABOUT_IMAGES,
  },
  "home.process": {
    label: "How we work",
    headingWords: ["Proven", "methodology.", "Sprint speed."],
    helperText: "scroll to explore →",
    backgroundImage:
      "/generated_image/webp/lone-figure-standing-on-a-dark-hilltop-holding-a-single.webp",
    steps: [
      {
        number: "01",
        title: "Discovery & Strategy",
        body: "We analyze your business goals, audience, and competition to create a custom roadmap tailored to your market.",
        tags: ["Competitor analysis", "Audience research", "Custom roadmap"],
      },
      {
        number: "02",
        title: "Design & Development",
        body: "Crafting high-impact campaigns or functional websites and automations with precision engineering.",
        tags: ["Brand-aligned design", "Campaign creation", "System architecture"],
      },
      {
        number: "03",
        title: "Launch & Optimize",
        body: "Deploying solutions and continuously refining for maximum performance across every touchpoint.",
        tags: ["A/B testing", "Performance tuning", "Real-time monitoring"],
      },
      {
        number: "04",
        title: "Analyze & Scale",
        body: "Detailed reporting to scale successful strategies. Build, test, learn, repeat.",
        tags: ["Growth dashboards", "Scaling playbooks", "Retro & iteration"],
      },
    ],
  },
  "home.audit": {
    badge: "$120 value — Free",
    headingLines: ["Claim Your", "Free Growth", "Audit."],
    description:
      "Get a 30-minute strategy sprint with our senior consultants to map the quick wins and long-term growth plays tailored to your brand.",
    ctaLabel: "Claim Free Audit",
    scheduleLabel: "Or schedule a meeting →",
    scheduleUrl: "https://calendly.com",
  },
  "home.contact": {
    label: "Get in touch",
    headingLines: ["Let's build", "your growth", "engine."],
    email: "info@jarwix.com",
    addressLines: ["444 Alaska Avenue Suite", "Torrance, CA 90503, USA"],
    scheduleUrl: "https://calendly.com",
    socials: [
      { label: "Instagram", href: "https://www.instagram.com/_jarwix_" },
      { label: "LinkedIn", href: "https://www.linkedin.com/company/jarwix/" },
      { label: "X", href: "https://x.com/InfoJarwix" },
      { label: "YouTube", href: "https://youtube.com/@jarwix-info" },
      { label: "Facebook", href: "https://www.facebook.com/jarwix" },
    ],
    scheduleLabel: "Or schedule a meeting →",
    formCtaLabel: "Send Message",
    successTitle: "Message received.",
    successBody:
      "Our team will contact you soon. In the meantime, feel free to schedule a meeting directly.",
  },
  "about.page": {
    label: "Who we are",
    headingLines: ["We are", "Jarwix."],
    subtitle:
      "An AI-powered growth agency helping ambitious businesses across the US, UK, and India scale online — without the complexity, without the fluff.",
    stats: [
      { value: "AI-First", suffix: "", label: "Strategy & execution" },
      { value: "Global", suffix: "", label: "Markets: US · UK · India" },
      { value: "Scalable", suffix: "", label: "Marketing + Web + AI" },
    ],
    storyLabel: "Our story",
    storyHeadlinePrefix: "Built for",
    storyHeadlineAccent: "builders.",
    storyParagraphs: [
      "Jarwix was founded in 2021 by a team of marketers and engineers who were tired of watching great businesses fail online — not because their product wasn't good, but because their digital presence wasn't.",
      "We started with one idea: what if a growth agency was built the way a product company is built? With systems, with data, with relentless iteration — and without the agency bloat.",
      "Three years later, we've helped over 100 businesses across the US, UK, and India build growth engines that don't sleep. AI-powered, automation-first, and obsessed with real outcomes.",
    ],
    storyHighlights: [
      "No retainer lock-ins",
      "Full transparency",
      "Results-led pricing",
    ],
    storyImage:
      "/generated_image/webp/small-team-of-three-figures-huddled-around-a-single-glowing.webp",
    storyImageAlt: "Jarwix team collaborating",
    galleryLabel: "How we work",
    galleryItems: DEFAULT_ABOUT_GALLERY_ITEMS,
    valuesLabel: "What drives us",
    valuesTitle: "Our values.",
    values: [
      {
        number: "01",
        title: "Results first",
        body: "Every decision we make is tied to a measurable outcome. Vanity metrics stay out of our reports.",
      },
      {
        number: "02",
        title: "Radical transparency",
        body: "You'll always know exactly what we're doing, why we're doing it, and how it's performing.",
      },
      {
        number: "03",
        title: "Built to scale",
        body: "We build systems, not campaigns. Everything we create is designed to compound over time.",
      },
      {
        number: "04",
        title: "AI-native thinking",
        body: "We use AI not as a buzzword but as a real lever — across strategy, execution, and automation.",
      },
    ],
    journeyLabel: "How we got here",
    journeyTitle: "Our journey.",
    milestones: [
      {
        year: "Day 1",
        event:
          "Founded with a clear mission: build AI-powered growth systems for ambitious businesses.",
      },
      {
        year: "Vision",
        event:
          "Expanding across US, UK, and India — bringing enterprise-grade AI to growing brands.",
      },
      {
        year: "Now",
        event:
          "Launching our full suite: Digital Marketing, Web & SEO, Creative Design, and Automation & AI.",
      },
      {
        year: "Next",
        event:
          "Scaling client results globally with AI-native systems that run, learn, and grow 24/7.",
      },
    ],
    ctaLabel: "Ready to grow?",
    ctaTitle: "Let's build your growth engine.",
    ctaDescription:
      "Claim a free 30-minute growth audit and we'll map out exactly what it would take to scale your business online.",
    ctaButtonLabel: "Claim Free Audit",
  },
  "services.hero": {
    label: "What we offer",
    headingLines: ["Growth", "services.", "Built different."],
    description:
      "Four interconnected service pillars — each one powered by AI, strategy, and execution — designed to work together and compound your growth.",
    primaryCtaLabel: "Start a project",
    secondaryCtaLabel: "Free audit →",
    heroImage:
      "/generated_image/webp/lone engineer on dark hilltop, single massive glowing machine rising behind them, amber and gold light, epic scale, vast sky, isometric aerial.webp",
  },
  "services.page": {
    bottomEyebrow: "Not sure where to start?",
    bottomTitle: "Get a free growth audit.",
    bottomDescription:
      "In 30 minutes we'll map your biggest growth opportunities across all four service pillars — no commitment required.",
    bottomCtaLabel: "Claim Free Audit",
    allServicesBackLabel: "All services",
    detailWhatLabel: "What we do",
    detailIncludesEyebrow: "Everything included",
    detailIncludesTitle: "What you get.",
    detailResultsEyebrow: "Results we deliver",
    detailFaqsEyebrow: "Common questions",
    detailCtaPrefix: "Ready to elevate with",
    detailCtaDescription:
      "Let's discuss your goals and build a growth system tailored to your business.",
    detailPrimaryCtaLabel: "Start a project",
    detailSecondaryCtaLabel: "Get a free audit →",
  },
  "portfolio.page": {
    eyebrow: "Our Work",
    heading: "Building the future of digital growth.",
    description:
      "A curated collection of digital strategies, high-converting platforms, and autonomous workflows designed to scale ambitious brands.",
    emptyMessage: "Selected case studies coming soon.",
  },
  "blog.page": {
    eyebrow: "Insights & Playbooks",
    heading: "Growth by design.",
    description:
      "Deep dives on AI agents, conversion engineering, performance creative, and compounding organic distribution.",
    emptyTitle: "New insights coming soon.",
    emptyBody:
      "Our team is preparing field-tested playbooks on AI automation, technical SEO, and high-converting web architecture.",
    backToBlogLabel: "Back to all articles",
  },
  "notfound.page": {
    eyebrow: "404 — Page Not Found",
    heading: "Lost in orbit.",
    description:
      "The page you're looking for doesn't exist or has moved. Let's get you back on track.",
    primaryCtaLabel: "Back to Home",
    secondaryLinks: [
      { label: "Explore Services", href: "/services" },
      { label: "Read Blog", href: "/blog" },
    ],
  },
  "site.footer": {
    logoImage: "/logo.svg",
    description:
      "Helping businesses grow through innovative digital solutions and strategic marketing.",
    tagline: "Elevate With AI. ™",
    copyright: "© 2026 Jarwix. All rights reserved.",
    newsletterTitle: "Subscribe to our newsletter",
    newsletterPlaceholder: "Your email address",
    newsletterButtonAriaLabel: "Subscribe",
    navColumnTitle: "Navigation",
    servicesColumnTitle: "Services",
    socialsColumnTitle: "Follow us",
    navLinks: DEFAULT_FOOTER_NAV_LINKS,
    socials: [
      { label: "Instagram", href: "https://www.instagram.com/_jarwix_" },
      { label: "LinkedIn", href: "https://www.linkedin.com/company/jarwix/" },
      { label: "X (Twitter)", href: "https://x.com/InfoJarwix" },
      { label: "YouTube", href: "https://youtube.com/@jarwix-info" },
      { label: "Facebook", href: "https://www.facebook.com/jarwix" },
    ],
    policies: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Service", href: "/terms" },
      { label: "Cookie Policy", href: "/cookies" },
    ],
  },
  "legal.privacy": {
    eyebrow: "Legal",
    title: "Privacy Policy",
    lastUpdated: "December 2026",
    intro:
      "Jarwix respects your privacy and is committed to protecting personal information collected through jarwix.com.",
    sections: [
      {
        heading: "1. Information We Collect",
        body: "When you request a free growth audit, submit a contact form, or subscribe to our newsletter, we collect the contact and business details you provide (such as name, email address, phone number, company name, website URL, and project goals).",
      },
      {
        heading: "2. How We Use Information",
        body: "We use submitted details to respond to inquiries, prepare growth audits, deliver requested services, and send occasional updates if you subscribe. We never sell your personal information to third parties.",
      },
      {
        heading: "3. Analytics & Cookies",
        body: "We use analytics tags (such as Google Tag Manager) to measure site traffic and performance. You can control cookies through your browser settings at any time.",
      },
      {
        heading: "4. Contact & Data Requests",
        body: "To request access, correction, or deletion of your data, email info@jarwix.com or write to Jarwix, 444 Alaska Avenue Suite, Torrance, CA 90503, USA.",
      },
    ],
  },
  "legal.terms": {
    eyebrow: "Legal",
    title: "Terms of Service",
    lastUpdated: "December 2026",
    intro:
      "By accessing or using this website, you agree to these Terms of Service governing Jarwix's digital marketing, web engineering, design, and AI automation services.",
    sections: [
      {
        heading: "1. Website Use & Intellectual Property",
        body: "All branding, copy, graphics, and source code published on this site belong to Jarwix or its licensors unless otherwise agreed in a signed client contract.",
      },
      {
        heading: "2. Audits & Proposals",
        body: "Free growth audits and strategy recommendations are provided for informational evaluation. Project scope, pricing, timelines, and deliverables are governed exclusively by separate written agreements.",
      },
      {
        heading: "3. Limitation of Liability",
        body: "This website is provided on an 'as is' basis. While we target measurable growth outcomes, advertising and SEO performance depend on market conditions and external platforms.",
      },
      {
        heading: "4. Contact",
        body: "Questions regarding these terms may be sent to info@jarwix.com.",
      },
    ],
  },
  "legal.cookies": {
    eyebrow: "Legal",
    title: "Cookie Policy",
    lastUpdated: "December 2026",
    intro:
      "This Cookie Policy explains how Jarwix uses cookies and similar tracking technologies across our website.",
    sections: [
      {
        heading: "1. Essential Cookies",
        body: "Essential cookies support core functionality such as session handling and security protections for administrative workflows.",
      },
      {
        heading: "2. Analytics & Performance Cookies",
        body: "Analytics tags help us understand aggregate visitor traffic, page performance, and conversion journeys so we can improve site speed and user experience.",
      },
      {
        heading: "3. Managing Preferences",
        body: "You can block or delete cookies in your browser settings at any time. Disabling certain cookies may affect site analytics accuracy.",
      },
    ],
  },
};
