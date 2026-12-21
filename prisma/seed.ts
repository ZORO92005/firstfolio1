import { PrismaClient, PackageCategory, ContentStatus } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Seeds ONLY genuine studio catalog, campaign, demo showcase, FAQ, and default
 * CMS content. Never seeds fake customers, fake orders, fake revenue, fake
 * launch bookings, fake testimonials, or default admin passwords.
 */
async function main() {
  console.log('Seeding FirstFolio studio configuration...');

  // 1. Packages
  const packages = [
    {
      slug: 'starter-folio',
      name: 'Starter Folio',
      category: PackageCategory.BASIC_2D,
      tagline: 'Clean, fast, responsive 2D portfolio crafted for placements and outreach.',
      description:
        'A bespoke, mobile-responsive 2D portfolio website designed around your profession, skills, education, and projects — ready to impress recruiters and clients.',
      pricePaise: 149900, // ₹1,499
      isCustomQuote: false,
      deliveryDaysMin: 4,
      deliveryDaysMax: 7,
      revisionLimit: 2,
      badge: null,
      isFeatured: false,
      sortOrder: 1,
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
      slug: 'pro-folio',
      name: 'Pro Folio',
      category: PackageCategory.ANIMATED,
      tagline: 'Fluid motion choreography, interactive cards, and elevated visual identity.',
      description:
        'An animated, design-forward portfolio combining GSAP scroll storytelling, tactile micro-interactions, custom visual direction, and optimized performance.',
      pricePaise: 349900, // ₹3,499
      isCustomQuote: false,
      deliveryDaysMin: 7,
      deliveryDaysMax: 12,
      revisionLimit: 3,
      badge: 'Most Popular',
      isFeatured: true,
      sortOrder: 2,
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
      slug: '3d-experience',
      name: '3D Experience',
      category: PackageCategory.INTERACTIVE_3D,
      tagline: 'Signature WebGL 3D environment built to stop recruiters mid-scroll.',
      description:
        'An unmistakable interactive 3D portfolio engineered with Three.js and React Three Fiber — complete with adaptive mobile performance, WebGL fallbacks, and cinematic scroll transitions.',
      pricePaise: 799900, // ₹7,999
      isCustomQuote: false,
      deliveryDaysMin: 12,
      deliveryDaysMax: 21,
      revisionLimit: 4,
      badge: 'Signature Studio',
      isFeatured: false,
      sortOrder: 3,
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
      slug: 'custom-folio',
      name: 'Custom Folio',
      category: PackageCategory.CUSTOM,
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
      sortOrder: 4,
      features: [
        'Discovery call & technical architecture plan',
        'Bespoke design system & optional 3D scenes',
        'Optional blog, CMS, analytics, or backend APIs',
        'Custom domain, SSL & deployment configuration',
        'Milestone previews & direct team channel',
        'Full source code handover upon completion',
      ],
      exclusions: [
        'Scope, hosting, and third-party fees itemized per quotation',
      ],
    },
  ];

  const seededPackages: Record<string, string> = {};
  for (const pkg of packages) {
    const record = await prisma.package.upsert({
      where: { slug: pkg.slug },
      update: pkg,
      create: pkg,
    });
    seededPackages[pkg.slug] = record.id;
  }

  // 2. Launch Campaign (₹299 for first 100 confirmed bookings)
  await prisma.campaign.upsert({
    where: { slug: 'launch-299' },
    update: {},
    create: {
      slug: 'launch-299',
      name: 'First 100 Launch Offer',
      headline: 'Your First Digital Identity Starts at ₹299.',
      description:
        'For our first 100 confirmed customers, FirstFolio builds a personalized responsive 2D portfolio website at a special launch price of ₹299 — split cleanly into ₹149.50 advance and ₹149.50 upon final approval.',
      launchPricePaise: 29900, // ₹299.00
      advancePaise: 14950, // ₹149.50
      finalPaise: 14950, // ₹149.50
      maxBookings: 100,
      isActive: true,
      eligiblePackageIds: seededPackages['starter-folio'] ? [seededPackages['starter-folio']] : [],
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
        'Remaining ₹149.50 is payable after you review and approve the website preview.',
        'Final source code ZIP is released once full payment is verified.',
      ],
    },
  });

  // 3. Three Original Demonstration Projects (explicitly labeled isDemo: true)
  const demoProjects = [
    {
      slug: 'dev-portfolio-demo',
      title: 'Arjun Menon — Systems Developer Demo',
      category: '2D Developer Portfolio',
      summary:
        'A crisp engineering portfolio concept featuring architecture diagrams, benchmark cards, and recruiter-ready project breakdowns.',
      description:
        'Original studio demonstration showcasing how FirstFolio presents software engineering depth — clean dark typography, filterable repositories, system metrics, and instant resume access.',
      techStack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Framer Motion'],
      demoUrl: '/work/demo/developer',
      isDemo: true,
      isFeatured: true,
      isPublished: true,
      sortOrder: 1,
      metrics: { lighthouse: '98+', layout: '2D Editorial Grid', demoBadge: 'Demonstration Project' },
      highlights: [
        'Structured project case studies with architecture notes',
        'Command-palette style quick navigation concept',
        'Instant resume download & recruiter contact card',
      ],
    },
    {
      slug: 'creative-designer-demo',
      title: 'Mira Kapoor — Product Designer Demo',
      category: 'Animated Designer Portfolio',
      summary:
        'An editorial motion-first design showcase with fluid typography, interactive visual tiles, and tactile case-study transitions.',
      description:
        'Original studio demonstration illustrating FirstFolio’s Animated Portfolio tier — intentional scroll rhythm, expressive color framing, responsive galleries, and visual storytelling.',
      techStack: ['React', 'GSAP ScrollTrigger', 'Framer Motion', 'Tailwind CSS'],
      demoUrl: '/work/demo/designer',
      isDemo: true,
      isFeatured: true,
      isPublished: true,
      sortOrder: 2,
      metrics: { motion: '60fps choreography', layout: 'Editorial Kinetic', demoBadge: 'Demonstration Project' },
      highlights: [
        'Staggered editorial typography and visual reveals',
        'Interactive design system & token preview board',
        'Case-study filter bar and full-bleed mockups',
      ],
    },
    {
      slug: 'immersive-3d-demo',
      title: 'NeoStudio — Interactive 3D Demo',
      category: 'Interactive 3D Portfolio',
      summary:
        'A WebGL-powered creative showcase with interactive spatial cards, reactive orbital geometry, and dynamic lighting.',
      description:
        'Original studio demonstration representing FirstFolio’s flagship 3D Experience package — custom Three.js shaders, touch-friendly parallax, and graceful non-WebGL fallbacks.',
      techStack: ['Three.js', 'React Three Fiber', 'Drei', 'GSAP'],
      demoUrl: '/work/demo/3d-studio',
      isDemo: true,
      isFeatured: true,
      isPublished: true,
      sortOrder: 3,
      metrics: { engine: 'WebGL / R3F', layout: 'Spatial Canvas', demoBadge: 'Demonstration Project' },
      highlights: [
        'Real-time interactive 3D object & lighting stage',
        'Smooth mouse and touch orbit exploration',
        'Automatic reduced-motion & low-power fallback',
      ],
    },
  ];

  for (const project of demoProjects) {
    await prisma.project.upsert({
      where: { slug: project.slug },
      update: project,
      create: project,
    });
  }

  // 4. Default FAQs
  const existingFaqCount = await prisma.faqItem.count();
  if (existingFaqCount === 0) {
    await prisma.faqItem.createMany({
      data: [
        {
          category: 'Pricing & Offer',
          sortOrder: 1,
          question: 'How does the ₹299 Launch Offer actually work?',
          answer:
            'Our launch offer covers a complete, personalized responsive 2D portfolio website for the first 100 confirmed customers. You pay ₹149.50 advance only after we review your request and share your quotation, and the remaining ₹149.50 once you review and approve the finished preview. Only verified advance payments reserve a slot.',
        },
        {
          category: 'Service',
          sortOrder: 2,
          question: 'Do I need to know how to code or use a website builder?',
          answer:
            'No. FirstFolio is a done-for-you custom portfolio development studio. We do not sell courses or templates for you to assemble — you simply share your details, resume, and preferences, and our team personally designs, builds, previews, and delivers the finished website.',
        },
        {
          category: 'Timeline',
          sortOrder: 3,
          question: 'How long does delivery take?',
          answer:
            'Starter 2D portfolios typically take 4–7 days after advance payment verification. Pro Animated portfolios take 7–12 days, Interactive 3D portfolios take 12–21 days, and Custom builds are scoped individually with milestone dates on your quotation.',
        },
        {
          category: 'Revisions',
          sortOrder: 4,
          question: 'How many revisions are included?',
          answer:
            'The ₹299 Launch Offer includes 1 revision round. Starter Folio includes 2, Pro Folio includes 3, 3D Experience includes 4, and Custom quotations specify the exact revision count. Extra revisions can always be requested at a transparent quoted rate.',
        },
        {
          category: 'Domain & Hosting',
          sortOrder: 5,
          question: 'Are a custom domain and paid hosting included?',
          answer:
            'Domain registration and paid hosting plans are separate unless explicitly included in a custom quotation. We deploy your finished site to compatible free or user-owned hosting (such as Vercel, Netlify, or your own hosting provider) and help connect your domain if you own one.',
        },
        {
          category: 'Ownership',
          sortOrder: 6,
          question: 'Will I receive the full source code?',
          answer:
            'Yes. Once final payment is verified, your source code ZIP download unlocks directly inside your Customer Dashboard along with your live website link and final invoice.',
        },
        {
          category: 'Payments',
          sortOrder: 7,
          question: 'How are payments structured and secured?',
          answer:
            'All packages use a 50% advance / 50% final approval split. Online payments are created and cryptographically verified server-side via Razorpay (or manually verified with transaction reference by our studio team). Enquiries never charge you automatically.',
        },
        {
          category: '3D Experience',
          sortOrder: 8,
          question: 'Will a 3D portfolio work smoothly on mobile phones?',
          answer:
            'Yes. Every interactive 3D portfolio we deliver includes adaptive quality tiers — lighter geometry and particle counts on tablets and phones, pause-when-offscreen rendering, `prefers-reduced-motion` support, and a clean visual fallback if WebGL is unavailable.',
        },
      ],
    });
  }

  // 5. Global Website Settings
  await prisma.websiteSettings.upsert({
    where: { key: 'global' },
    update: {},
    create: {
      key: 'global',
      brandName: 'FirstFolio',
      tagline: 'Your Identity. Your Portfolio. Your Future.',
      announcementEnabled: true,
      announcementText: 'LIMITED LAUNCH OFFER — Your First Portfolio for Just ₹299!',
      announcementLink: '/pricing#launch-offer',
      contactEmail: 'hello@firstfolio.studio',
      contactPhone: null,
      whatsappNumber: null,
      socialLinks: {},
      seoTitle: 'FirstFolio — Custom 3D Portfolio Website Development Studio',
      seoDescription:
        'Turn your skills, projects and achievements into a powerful digital identity with a custom 2D, animated, or interactive 3D portfolio website designed exclusively for you.',
      maintenanceMode: false,
      paymentProvider: 'RAZORPAY',
    },
  });

  // 6. Editable CMS Sections (WebsiteContent)
  const cmsSections = [
    {
      page: 'home',
      sectionKey: 'hero',
      title: 'Your Story Deserves More Than a Resume.',
      subtitle: 'Turn your skills, projects and achievements into a powerful digital identity with a portfolio designed exclusively for you.',
      body: 'Your Identity. Your Portfolio. Your Future.',
      data: {
        primaryCtaLabel: 'Build My Portfolio',
        primaryCtaHref: '/order',
        secondaryCtaLabel: 'Explore Our Work',
        secondaryCtaHref: '/work',
        badgeText: 'Custom 2D · Animated · Interactive 3D Studio',
      },
      sortOrder: 1,
    },
    {
      page: 'home',
      sectionKey: 'final_cta',
      title: "Let's Build Something That Represents You.",
      subtitle: 'Share your goals, projects, and style preferences. We send a transparent quotation before any payment begins.',
      body: '',
      data: {
        buttonLabel: 'Start Your Portfolio',
        buttonHref: '/order',
      },
      sortOrder: 10,
    },
    {
      page: 'about',
      sectionKey: 'mission',
      title: 'We Build Your Digital Identity — You Focus on Your Craft.',
      subtitle: 'FirstFolio is a dedicated custom portfolio website development studio.',
      body: 'Students, freshers, developers, designers, freelancers, and creators come to us with their story, projects, and goals. Our team personally architects, designs, animates, and delivers the finished website — complete with source code and deployment guidance. We do not sell coding courses or DIY templates.',
      data: {},
      sortOrder: 1,
    },
  ];

  for (const section of cmsSections) {
    await prisma.websiteContent.upsert({
      where: {
        page_sectionKey: { page: section.page, sectionKey: section.sectionKey },
      },
      update: {},
      create: {
        ...section,
        status: ContentStatus.PUBLISHED,
      },
    });
  }

  console.log('Seed completed successfully.');
}

main()
  .catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
