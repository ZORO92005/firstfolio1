import { ContentStatus } from '@prisma/client';
import { prisma, isDatabaseConnectionError, isDatabaseUrlConfigured } from '@/lib/prisma';
import { getLaunchCampaignSummary, type LaunchCampaignSummary } from '@/services/campaign';

export interface PublicSettings {
  brandName: string;
  tagline: string;
  logoUrl: string | null;
  announcementEnabled: boolean;
  announcementText: string;
  announcementLink: string;
  contactEmail: string;
  contactPhone: string | null;
  whatsappNumber: string | null;
  address: string | null;
  socialLinks: Record<string, string>;
  seoTitle: string;
  seoDescription: string;
  maintenanceMode: boolean;
  maintenanceMessage: string | null;
}

const DEFAULT_SETTINGS: PublicSettings = {
  brandName: 'FirstFolio',
  tagline: 'Your Identity. Your Portfolio. Your Future.',
  logoUrl: null,
  announcementEnabled: true,
  announcementText: 'LIMITED LAUNCH OFFER — Your First Portfolio for Just ₹299!',
  announcementLink: '/pricing#launch-offer',
  contactEmail: 'hello@firstfolio.studio',
  contactPhone: null,
  whatsappNumber: null,
  address: null,
  socialLinks: {},
  seoTitle: 'FirstFolio — Custom 3D Portfolio Website Development Studio',
  seoDescription:
    'Turn your skills, projects and achievements into a powerful digital identity with a custom 2D, animated, or interactive 3D portfolio website designed exclusively for you.',
  maintenanceMode: false,
  maintenanceMessage: null,
};

export async function getPublicSettings(): Promise<PublicSettings> {
  if (!isDatabaseUrlConfigured()) return DEFAULT_SETTINGS;
  try {
    const s = await prisma.websiteSettings.findUnique({ where: { key: 'global' } });
    if (!s) return DEFAULT_SETTINGS;
    return {
      brandName: s.brandName,
      tagline: s.tagline,
      logoUrl: s.logoUrl,
      announcementEnabled: s.announcementEnabled,
      announcementText: s.announcementText,
      announcementLink: s.announcementLink,
      contactEmail: s.contactEmail,
      contactPhone: s.contactPhone,
      whatsappNumber: s.whatsappNumber,
      address: s.address,
      socialLinks: (s.socialLinks as Record<string, string>) || {},
      seoTitle: s.seoTitle,
      seoDescription: s.seoDescription,
      maintenanceMode: s.maintenanceMode,
      maintenanceMessage: s.maintenanceMessage,
    };
  } catch (err) {
    if (isDatabaseConnectionError(err)) return DEFAULT_SETTINGS;
    throw err;
  }
}

export interface PublicPackage {
  id: string;
  slug: string;
  name: string;
  category: 'BASIC_2D' | 'ANIMATED' | 'INTERACTIVE_3D' | 'CUSTOM';
  tagline: string;
  description: string;
  pricePaise: number | null;
  isCustomQuote: boolean;
  deliveryDaysMin: number;
  deliveryDaysMax: number;
  revisionLimit: number;
  badge: string | null;
  isFeatured: boolean;
  features: string[];
  exclusions: string[];
}

const DEFAULT_PACKAGES_STRUCTURE: PublicPackage[] = [
  {
    id: 'starter-folio',
    slug: 'starter-folio',
    name: 'Starter Folio',
    category: 'BASIC_2D',
    tagline: 'Clean, fast, responsive 2D portfolio crafted for placements and outreach.',
    description:
      'A bespoke, mobile-responsive 2D portfolio website designed around your profession, skills, education, and projects — ready to impress recruiters and clients.',
    pricePaise: 149900,
    isCustomQuote: false,
    deliveryDaysMin: 4,
    deliveryDaysMax: 7,
    revisionLimit: 2,
    badge: null,
    isFeatured: false,
    features: [
      'Personalized responsive 2D layout',
      'Hero introduction & About section',
      'Skills, Education & Projects showcase',
      'Resume download & Contact section',
      'Two refinement rounds included',
      'Clean source code delivery',
      'Deployment assistance (hosting compatible)',
    ],
    exclusions: [
      'Custom WebGL / 3D experiences',
      'Domain registration & paid hosting fees',
      'Custom backend APIs or CMS integrations',
    ],
  },
  {
    id: 'pro-folio',
    slug: 'pro-folio',
    name: 'Pro Folio',
    category: 'ANIMATED',
    tagline: 'Fluid motion choreography, interactive cards, and elevated visual identity.',
    description:
      'An animated, design-forward portfolio combining GSAP scroll storytelling, tactile micro-interactions, custom visual direction, and optimized performance.',
    pricePaise: 349900,
    isCustomQuote: false,
    deliveryDaysMin: 7,
    deliveryDaysMax: 12,
    revisionLimit: 3,
    badge: 'Most Popular',
    isFeatured: true,
    features: [
      'Everything in Starter Folio',
      'Custom GSAP ScrollTrigger & motion language',
      'Interactive project case-study modals / pages',
      'Magnetic navigation, 3D tilt cards & reveals',
      'Working contact form integration',
      'SEO metadata & OpenGraph social cards',
      'Three refinement rounds included',
      'Source code + deployment support',
    ],
    exclusions: [
      'Full interactive Three.js / WebGL scenes',
      'Domain registration & paid hosting fees',
      'Third-party paid API subscriptions',
    ],
  },
  {
    id: '3d-experience',
    slug: '3d-experience',
    name: '3D Experience',
    category: 'INTERACTIVE_3D',
    tagline: 'Signature WebGL 3D environment built to stop recruiters mid-scroll.',
    description:
      'An unmistakable interactive 3D portfolio engineered with Three.js and React Three Fiber — complete with adaptive mobile performance, WebGL fallbacks, and cinematic scroll transitions.',
    pricePaise: 799900,
    isCustomQuote: false,
    deliveryDaysMin: 12,
    deliveryDaysMax: 21,
    revisionLimit: 4,
    badge: 'Signature Studio',
    isFeatured: false,
    features: [
      'Everything in Pro Folio',
      'Custom interactive Three.js / R3F 3D hero scene',
      'Scroll-driven camera & lighting transitions',
      'Mouse- & touch-responsive 3D showcase objects',
      'Adaptive desktop / tablet / mobile quality tiers',
      'WebGL & reduced-motion graceful fallbacks',
      'Four refinement rounds included',
      'Source code + deployment assistance',
    ],
    exclusions: [
      'Paid licensed 3D assets or external stock models',
      'Domain registration & paid hosting fees',
      'Custom backend databases unless quoted separately',
    ],
  },
  {
    id: 'custom-folio',
    slug: 'custom-folio',
    name: 'Custom Folio',
    category: 'CUSTOM',
    tagline: 'Fully bespoke architecture, portals, blogs, CMS, or multi-page studio sites.',
    description:
      'Tailored end-to-end web development for founders, agencies, creators, and professionals who need unique visual systems, integrations, authentication, or dynamic workflows.',
    pricePaise: null,
    isCustomQuote: true,
    deliveryDaysMin: 14,
    deliveryDaysMax: 35,
    revisionLimit: 5,
    badge: 'Tailored',
    isFeatured: false,
    features: [
      'Discovery call & technical architecture plan',
      'Bespoke design system & optional 3D scenes',
      'Optional blog, CMS, analytics, or backend APIs',
      'Custom domain, SSL & deployment configuration',
      'Milestone previews & direct team channel',
      'Full source code handover upon completion',
    ],
    exclusions: ['Scope, hosting, and third-party fees itemized per quotation'],
  },
];

export async function getPublicPackages(): Promise<PublicPackage[]> {
  if (!isDatabaseUrlConfigured()) return DEFAULT_PACKAGES_STRUCTURE;
  try {
    const rows = await prisma.package.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    });
    if (rows.length === 0) return DEFAULT_PACKAGES_STRUCTURE;
    return rows.map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      category: p.category,
      tagline: p.tagline,
      description: p.description,
      pricePaise: p.pricePaise,
      isCustomQuote: p.isCustomQuote,
      deliveryDaysMin: p.deliveryDaysMin,
      deliveryDaysMax: p.deliveryDaysMax,
      revisionLimit: p.revisionLimit,
      badge: p.badge,
      isFeatured: p.isFeatured,
      features: Array.isArray(p.features) ? (p.features as string[]) : [],
      exclusions: Array.isArray(p.exclusions) ? (p.exclusions as string[]) : [],
    }));
  } catch (err) {
    if (isDatabaseConnectionError(err)) return DEFAULT_PACKAGES_STRUCTURE;
    throw err;
  }
}

export interface PublicProject {
  id: string;
  slug: string;
  title: string;
  category: string;
  summary: string;
  description: string;
  techStack: string[];
  imageUrl: string | null;
  demoUrl: string;
  isDemo: boolean;
  isFeatured: boolean;
  highlights: string[];
}

const DEFAULT_DEMO_PROJECTS: PublicProject[] = [
  {
    id: 'dev-portfolio-demo',
    slug: 'dev-portfolio-demo',
    title: 'Arjun Menon — Systems Developer Demo',
    category: '2D Developer Portfolio',
    summary:
      'A crisp engineering portfolio concept featuring architecture diagrams, benchmark cards, and recruiter-ready project breakdowns.',
    description:
      'Original studio demonstration showcasing how FirstFolio presents software engineering depth — clean dark typography, filterable repositories, system metrics, and instant resume access.',
    techStack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Framer Motion'],
    imageUrl: null,
    demoUrl: '/work/demo/developer',
    isDemo: true,
    isFeatured: true,
    highlights: [
      'Structured project case studies with architecture notes',
      'Clean navigation and recruiter-focused hierarchy',
      'Instant resume download & contact card concept',
    ],
  },
  {
    id: 'creative-designer-demo',
    slug: 'creative-designer-demo',
    title: 'Mira Kapoor — Product Designer Demo',
    category: 'Animated Designer Portfolio',
    summary:
      'An editorial motion-first design showcase with fluid typography, interactive visual tiles, and tactile case-study transitions.',
    description:
      'Original studio demonstration illustrating FirstFolio’s Animated Portfolio tier — intentional scroll rhythm, expressive color framing, responsive galleries, and visual storytelling.',
    techStack: ['React', 'GSAP ScrollTrigger', 'Framer Motion', 'Tailwind CSS'],
    imageUrl: null,
    demoUrl: '/work/demo/designer',
    isDemo: true,
    isFeatured: true,
    highlights: [
      'Staggered editorial typography and visual reveals',
      'Interactive design system & token preview board',
      'Case-study filter bar and visual mockups',
    ],
  },
  {
    id: 'immersive-3d-demo',
    slug: 'immersive-3d-demo',
    title: 'NeoStudio — Interactive 3D Demo',
    category: 'Interactive 3D Portfolio',
    summary:
      'A WebGL-powered creative showcase with interactive spatial cards, reactive orbital geometry, and dynamic lighting.',
    description:
      'Original studio demonstration representing FirstFolio’s flagship 3D Experience package — custom Three.js shaders, touch-friendly parallax, and graceful non-WebGL fallbacks.',
    techStack: ['Three.js', 'React Three Fiber', 'Drei', 'GSAP'],
    imageUrl: null,
    demoUrl: '/work/demo/3d-studio',
    isDemo: true,
    isFeatured: true,
    highlights: [
      'Real-time interactive 3D object & lighting stage',
      'Smooth mouse and touch exploration',
      'Automatic reduced-motion & low-power fallback',
    ],
  },
];

export async function getPublicProjects(): Promise<PublicProject[]> {
  if (!isDatabaseUrlConfigured()) return DEFAULT_DEMO_PROJECTS;
  try {
    const rows = await prisma.project.findMany({
      where: { isPublished: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    });
    if (rows.length === 0) return DEFAULT_DEMO_PROJECTS;
    return rows.map((p) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      category: p.category,
      summary: p.summary,
      description: p.description,
      techStack: p.techStack,
      imageUrl: p.imageUrl,
      demoUrl: p.demoUrl,
      isDemo: p.isDemo,
      isFeatured: p.isFeatured,
      highlights: p.highlights,
    }));
  } catch (err) {
    if (isDatabaseConnectionError(err)) return DEFAULT_DEMO_PROJECTS;
    throw err;
  }
}

export interface PublicFaq {
  id: string;
  question: string;
  answer: string;
  category: string;
}

const DEFAULT_FAQS: PublicFaq[] = [
  {
    id: 'faq-1',
    category: 'Pricing & Offer',
    question: 'How does the ₹299 Launch Offer actually work?',
    answer:
      'Our launch offer covers a complete, personalized responsive 2D portfolio website for the first 100 confirmed customers. You pay ₹149.50 advance only after we review your request and share your quotation, and the remaining ₹149.50 once you review and approve the finished preview. Only verified advance payments reserve a slot.',
  },
  {
    id: 'faq-2',
    category: 'Service',
    question: 'Do I need to know how to code or use a website builder?',
    answer:
      'No. FirstFolio is a done-for-you custom portfolio development studio. We do not teach coding or sell DIY templates — you share your details, resume, and preferences, and our team personally designs, builds, previews, and delivers the finished website.',
  },
  {
    id: 'faq-3',
    category: 'Timeline',
    question: 'How long does delivery take?',
    answer:
      'Starter 2D portfolios typically take 4–7 days after advance payment verification. Pro Animated portfolios take 7–12 days, Interactive 3D portfolios take 12–21 days, and Custom builds are scoped individually with milestone dates on your quotation.',
  },
  {
    id: 'faq-4',
    category: 'Revisions',
    question: 'How many revisions are included?',
    answer:
      'The ₹299 Launch Offer includes 1 revision round. Starter Folio includes 2, Pro Folio includes 3, 3D Experience includes 4, and Custom quotations specify the exact revision count. Additional revisions can be quoted transparently.',
  },
  {
    id: 'faq-5',
    category: 'Domain & Hosting',
    question: 'Are a custom domain and paid hosting included?',
    answer:
      'Domain registration and paid hosting plans are separate unless explicitly included in a custom quotation. We deploy your site to compatible hosting and help connect your domain if you purchase one.',
  },
  {
    id: 'faq-6',
    category: 'Ownership',
    question: 'Will I receive the full source code?',
    answer:
      'Yes. Once final payment is verified, your source code ZIP download unlocks inside your Customer Dashboard along with your live website link and final invoice.',
  },
  {
    id: 'faq-7',
    category: 'Payments',
    question: 'How are payments structured and secured?',
    answer:
      'All packages use a 50% advance / 50% final approval split. Online payments are created and cryptographically verified server-side via Razorpay (or manually verified by our studio team). Enquiries never charge you automatically.',
  },
  {
    id: 'faq-8',
    category: '3D Experience',
    question: 'Will a 3D portfolio work smoothly on mobile phones?',
    answer:
      'Yes. Every interactive 3D portfolio includes adaptive quality tiers — lighter geometry and particles on tablets and phones, offscreen pausing, reduced-motion support, and a clean fallback if WebGL is unavailable.',
  },
];

export async function getPublicFaqs(): Promise<PublicFaq[]> {
  if (!isDatabaseUrlConfigured()) return DEFAULT_FAQS;
  try {
    const rows = await prisma.faqItem.findMany({
      where: { isPublished: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
    if (rows.length === 0) return DEFAULT_FAQS;
    return rows.map((f) => ({
      id: f.id,
      question: f.question,
      answer: f.answer,
      category: f.category,
    }));
  } catch (err) {
    if (isDatabaseConnectionError(err)) return DEFAULT_FAQS;
    throw err;
  }
}

export interface PublicTestimonial {
  id: string;
  authorName: string;
  authorRole: string;
  quote: string;
  rating: number;
}

/** Never fabricates testimonials; returns [] until real ones are published in /control-center. */
export async function getPublicTestimonials(): Promise<PublicTestimonial[]> {
  if (!isDatabaseUrlConfigured()) return [];
  try {
    const rows = await prisma.testimonial.findMany({
      where: { isPublished: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    });
    return rows.map((t) => ({
      id: t.id,
      authorName: t.authorName,
      authorRole: t.authorRole,
      quote: t.quote,
      rating: t.rating,
    }));
  } catch (err) {
    if (isDatabaseConnectionError(err)) return [];
    throw err;
  }
}

export async function getPageContentMap(
  page: string
): Promise<Record<string, { title: string | null; subtitle: string | null; body: string | null; data: Record<string, unknown> }>> {
  if (!isDatabaseUrlConfigured()) return {};
  try {
    const rows = await prisma.websiteContent.findMany({
      where: { page, status: ContentStatus.PUBLISHED },
      orderBy: { sortOrder: 'asc' },
    });
    const map: Record<string, { title: string | null; subtitle: string | null; body: string | null; data: Record<string, unknown> }> = {};
    for (const r of rows) {
      map[r.sectionKey] = {
        title: r.title,
        subtitle: r.subtitle,
        body: r.body,
        data: (r.data as Record<string, unknown>) || {},
      };
    }
    return map;
  } catch (err) {
    if (isDatabaseConnectionError(err)) return {};
    throw err;
  }
}

/**
 * Returns real DB campaign counts when PostgreSQL is connected.
 * NEVER fabricates a booking number when the database is unavailable!
 */
export async function getSafeLaunchCampaign(): Promise<LaunchCampaignSummary> {
  if (isDatabaseUrlConfigured()) {
    try {
      const summary = await getLaunchCampaignSummary();
      if (summary) return summary;
    } catch (err) {
      if (!isDatabaseConnectionError(err)) throw err;
    }
  }

  return {
    id: 'launch-299-unavailable',
    slug: 'launch-299',
    name: 'First 100 Launch Offer',
    headline: 'Your First Digital Identity Starts at ₹299.',
    description:
      'For our first 100 confirmed customers, FirstFolio builds a personalized responsive 2D portfolio website at ₹299 — split into ₹149.50 advance and ₹149.50 upon final approval.',
    launchPricePaise: 29900,
    advancePaise: 14950,
    finalPaise: 14950,
    maxBookings: 100,
    confirmedBookings: 0,
    remainingBookings: 0,
    isActive: true,
    isAvailable: false,
    startsAt: null,
    endsAt: null,
    includedFeatures: [
      'Responsive 2D design tailored to your profile',
      'Introduction & About section',
      'Skills, Education & Projects sections',
      'Contact information & Resume download',
      'One revision round included',
      'Source code delivery after final payment',
      'Deployment assistance (subject to hosting compatibility)',
    ],
    excludedFeatures: [
      'Custom 3D experiences or WebGL scenes',
      'Advanced GSAP scroll animation suites',
      'Domain purchase & paid hosting plans',
      'Paid third-party services or backend integrations',
      'Additional revisions beyond the included round',
    ],
    terms: [
      'Limited strictly to the first 100 confirmed customers.',
      'Only verified ₹149.50 advance payments reserve a launch slot.',
      'Enquiries, abandoned checkouts, and incomplete payments do not count.',
      'Remaining ₹149.50 is payable after preview approval.',
      'Final source code ZIP is released once full payment is verified.',
    ],
    databaseUnavailable: true,
  };
}
