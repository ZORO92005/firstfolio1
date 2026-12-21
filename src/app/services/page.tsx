import type { Metadata } from 'next';
import { Check, Layers, Sparkles, Box, Wrench, ArrowRight } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { AnimatedHeading, ScrollReveal, StudioButton, TiltCard } from '@/components/animations/MotionPrimitives';
import { StudioBadge } from '@/components/ui/Primitives';
import { InteractiveOrbScene } from '@/components/three/InteractiveOrbScene';

export const metadata: Metadata = {
  title: 'Services',
  description: 'Explore FirstFolio custom 2D, animated, interactive 3D, and fully customized portfolio website development services.',
};

const SERVICE_TIERS = [
  {
    id: '2d',
    icon: Layers,
    eyebrow: 'Service 01',
    title: 'Basic 2D Portfolio Websites',
    summary:
      'Ultra-fast, recruiter-ready digital resumes crafted around crisp typography, structured project cards, and responsive perfection across every screen.',
    idealFor: 'College students, freshers, software engineers, job seekers, and launch offer clients.',
    accentColor: '#8b5cf6',
    features: [
      'Bespoke visual layout aligned to your profession',
      'Hero introduction, About, Skills, Education & Projects',
      'Resume PDF download & contact section',
      'Accessibility & mobile-first responsiveness',
      'Clean source code delivery & deployment guidance',
    ],
    ctaHref: '/order?package=starter-folio',
  },
  {
    id: 'animated',
    icon: Sparkles,
    eyebrow: 'Service 02',
    title: 'Animated Portfolio Websites',
    summary:
      'Kinetic web experiences elevated with GSAP ScrollTrigger sequences, 3D tilt hover lighting, tactile transitions, and editorial storytelling rhythm.',
    idealFor: 'UI/UX designers, frontend developers, creators, freelancers, and product builders.',
    accentColor: '#c084fc',
    features: [
      'Scroll-driven section reveals & depth parallax',
      'Interactive case-study modals and image frames',
      'Magnetic navigation & micro-interactions',
      'Working contact form & social OpenGraph metadata',
      'Reduced-motion support for every visitor',
    ],
    ctaHref: '/order?package=pro-folio',
  },
  {
    id: '3d',
    icon: Box,
    eyebrow: 'Service 03',
    title: 'Advanced Interactive 3D Portfolio Websites',
    summary:
      'Immersive Three.js and React Three Fiber digital spaces featuring procedural lighting, interactive 3D objects, camera transitions, and adaptive mobile performance.',
    idealFor: 'Creative technologists, senior developers, game/3D artists, founders, and standout brands.',
    accentColor: '#38bdf8',
    features: [
      'Custom WebGL hero environment & camera choreography',
      'Mouse- and touch-responsive floating 3D objects',
      'Instanced particle systems & optimized draw calls',
      'Desktop / tablet / mobile quality tiers',
      'Automatic fallback when WebGL is unavailable',
    ],
    ctaHref: '/order?package=3d-experience',
  },
  {
    id: 'custom',
    icon: Wrench,
    eyebrow: 'Service 04',
    title: 'Fully Customized Portfolio Websites',
    summary:
      'End-to-end bespoke web engineering including multi-page architectures, blogs, headless CMS, analytics, portals, or specialized integrations.',
    idealFor: 'Entrepreneurs, studios, consultants, and professionals requiring custom workflows.',
    accentColor: '#60a5fa',
    features: [
      'Dedicated technical planning & custom quotation',
      'Optional database, CMS, or authentication modules',
      'Custom domain, SSL & cloud deployment setup',
      'Milestone previews & direct team messaging',
      'Complete code ownership on final handover',
    ],
    ctaHref: '/order?package=custom-folio',
  },
];

export default function ServicesPage() {
  return (
    <PublicShell>
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <StudioBadge tone="violet">Done-For-You Studio</StudioBadge>
            <AnimatedHeading as="h1" immediate className="mt-5 text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Custom Portfolio Engineering, Built Entirely For You.
            </AnimatedHeading>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              We do not teach coding or hand you confusing templates. Share your story, goals, and
              projects — our team personally designs, develops, tests, and delivers your website.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <StudioButton href="/order" variant="primary" size="lg">
                Build My Portfolio
                <ArrowRight className="h-4 w-4" />
              </StudioButton>
              <StudioButton href="/pricing" variant="secondary" size="lg">
                Compare Pricing
              </StudioButton>
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="glass-panel rounded-3xl p-4">
              <InteractiveOrbScene accentColor="#8b5cf6" className="h-[320px] w-full" />
              <p className="mt-2 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400">
                Drag to inspect real-time WebGL craft
              </p>
            </div>
          </div>
        </div>

        <div className="mt-20 space-y-8">
          {SERVICE_TIERS.map((tier, idx) => {
            const Icon = tier.icon;
            return (
              <ScrollReveal key={tier.id} delay={idx * 0.05}>
                <TiltCard maxTilt={3} className="p-6 sm:p-10">
                  <div id={tier.id} className="grid gap-8 scroll-mt-28 lg:grid-cols-12 lg:items-center">
                    <div className="lg:col-span-7">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-violet-400/30 bg-violet-500/15 text-violet-300">
                          <Icon className="h-5 w-5" />
                        </span>
                        <span className="font-mono text-xs uppercase tracking-[0.2em] text-violet-300">
                          {tier.eyebrow}
                        </span>
                      </div>
                      <h2 className="mt-5 font-display text-2xl font-bold text-white sm:text-3xl">
                        {tier.title}
                      </h2>
                      <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                        {tier.summary}
                      </p>
                      <p className="mt-4 text-xs text-slate-400">
                        <strong className="text-slate-200">Ideal for:</strong> {tier.idealFor}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-[#070812]/80 p-6 lg:col-span-5">
                      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-400">
                        Key Deliverables
                      </p>
                      <ul className="mt-4 space-y-2.5 text-sm text-slate-200">
                        {tier.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2.5">
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-6">
                        <StudioButton href={tier.ctaHref} variant="primary" size="sm" className="w-full">
                          Order This Tier
                          <ArrowRight className="h-3.5 w-3.5" />
                        </StudioButton>
                      </div>
                    </div>
                  </div>
                </TiltCard>
              </ScrollReveal>
            );
          })}
        </div>
      </section>
    </PublicShell>
  );
}
