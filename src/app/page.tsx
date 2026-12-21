import { PublicShell } from '@/components/layout/PublicShell';
import { HeroSection } from '@/components/home/HeroSection';
import {
  LaunchOfferSection,
  ServicesSection,
  FeaturedWorkSection,
  HowItWorksSection,
  PricingSection,
  WhyFirstFolioSection,
  TestimonialsSection,
  FaqSection,
  FinalCtaSection,
} from '@/components/home/HomeClientSections';
import {
  getPageContentMap,
  getPublicFaqs,
  getPublicPackages,
  getPublicProjects,
  getPublicSettings,
  getPublicTestimonials,
  getSafeLaunchCampaign,
} from '@/services/cms';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [settings, contentMap, campaign, packages, projects, faqs, testimonials] =
    await Promise.all([
      getPublicSettings(),
      getPageContentMap('home'),
      getSafeLaunchCampaign(),
      getPublicPackages(),
      getPublicProjects(),
      getPublicFaqs(),
      getPublicTestimonials(),
    ]);

  const hero = contentMap['hero'];
  const heroData = (hero?.data || {}) as Record<string, string>;
  const cta = contentMap['final_cta'];
  const ctaData = (cta?.data || {}) as Record<string, string>;

  return (
    <PublicShell>
      <HeroSection
        headline={hero?.title || 'Your Story Deserves More Than a Resume.'}
        subtitle={
          hero?.subtitle ||
          'Turn your skills, projects and achievements into a powerful digital identity with a portfolio designed exclusively for you.'
        }
        tagline={hero?.body || settings.tagline}
        badgeText={heroData.badgeText || 'Custom 2D · Animated · Interactive 3D Studio'}
        primaryCtaLabel={heroData.primaryCtaLabel || 'Build My Portfolio'}
        primaryCtaHref={heroData.primaryCtaHref || '/order'}
        secondaryCtaLabel={heroData.secondaryCtaLabel || 'Explore Our Work'}
        secondaryCtaHref={heroData.secondaryCtaHref || '/work'}
      />

      <LaunchOfferSection campaign={campaign} />
      <ServicesSection />
      <FeaturedWorkSection projects={projects.filter((p) => p.isFeatured)} />
      <HowItWorksSection />
      <PricingSection packages={packages} />
      <WhyFirstFolioSection />
      <TestimonialsSection testimonials={testimonials} />
      <FaqSection faqs={faqs} />
      <FinalCtaSection
        title={cta?.title || "Let's Build Something That Represents You."}
        subtitle={
          cta?.subtitle ||
          'Share your goals, projects, and style preferences. We send a transparent quotation before any payment begins.'
        }
        buttonLabel={ctaData.buttonLabel || 'Start Your Portfolio'}
        buttonHref={ctaData.buttonHref || '/order'}
      />
    </PublicShell>
  );
}
