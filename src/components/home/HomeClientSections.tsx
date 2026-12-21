'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Check,
  X,
  ArrowRight,
  ChevronDown,
  Layers,
  Sparkles,
  Box,
  Code2,
  Palette,
  Cpu,
  MessageSquare,
  Rocket,
  Shield,
  Smartphone,
  FileCode2,
  Zap,
  Eye,
  Send,
  FileCheck2,
  Lightbulb,
  Database,
  Star,
} from 'lucide-react';
import {
  AnimatedHeading,
  ScrollReveal,
  StudioButton,
  TiltCard,
} from '@/components/animations/MotionPrimitives';
import { StudioBadge } from '@/components/ui/Primitives';
import { formatINR, cn } from '@/lib/utils';
import type { LaunchCampaignSummary } from '@/services/campaign';
import type { PublicFaq, PublicPackage, PublicProject, PublicTestimonial } from '@/services/cms';

gsap.registerPlugin(ScrollTrigger);

/* -------------------------------------------------------------------------- */
/* Launch Offer Section — REAL DB booking count (never fake!)                 */
/* -------------------------------------------------------------------------- */

export function LaunchOfferSection({ campaign }: { campaign: LaunchCampaignSummary }) {
  const filledPct =
    campaign.maxBookings > 0
      ? Math.min(100, Math.round((campaign.confirmedBookings / campaign.maxBookings) * 100))
      : 0;

  return (
    <section id="launch-offer" className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <ScrollReveal>
        <div className="glass-panel metallic-border relative overflow-hidden rounded-3xl p-6 sm:p-10 lg:p-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-violet-600/20 blur-[90px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-12 h-64 w-64 rounded-full bg-sky-500/15 blur-[90px]"
          />

          <div className="relative z-10 grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <StudioBadge tone="violet">
                <Sparkles className="h-3.5 w-3.5" />
                {campaign.name}
              </StudioBadge>

              <AnimatedHeading
                as="h2"
                className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[42px]"
              >
                {campaign.headline}
              </AnimatedHeading>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
                {campaign.description}
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-emerald-400/20 bg-emerald-500/[0.05] p-4">
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-emerald-300">
                    Included
                  </p>
                  <ul className="mt-3 space-y-1.5 text-xs text-slate-300">
                    {campaign.includedFeatures.slice(0, 5).map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400">
                    Excluded (Quotable separately)
                  </p>
                  <ul className="mt-3 space-y-1.5 text-xs text-slate-400">
                    {campaign.excludedFeatures.slice(0, 5).map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <StudioButton href="/order?offer=launch-299" variant="primary" size="lg">
                  Claim Launch Offer
                  <ArrowRight className="h-4 w-4" />
                </StudioButton>
                <Link
                  href="/pricing#launch-offer"
                  className="text-sm font-medium text-violet-300 underline decoration-violet-400/40 underline-offset-4 transition hover:text-white"
                >
                  Read full offer terms
                </Link>
              </div>
            </div>

            {/* Real Database Counter Panel */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-white/12 bg-[#070812]/90 p-6 shadow-2xl">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-400">
                      Launch Price
                    </p>
                    <p className="mt-1 font-display text-4xl font-bold text-gradient-studio">
                      {formatINR(campaign.launchPricePaise)}
                    </p>
                  </div>
                  <div className="text-right text-xs text-slate-400">
                    <p>{formatINR(campaign.advancePaise, { showDecimals: true })} advance</p>
                    <p className="mt-1">{formatINR(campaign.finalPaise, { showDecimals: true })} final</p>
                  </div>
                </div>

                {campaign.databaseUnavailable ? (
                  <div className="mt-5 rounded-xl border border-amber-400/25 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-200">
                    <div className="flex items-center gap-2 font-semibold">
                      <Database className="h-4 w-4" />
                      Live booking counter awaiting database connection
                    </div>
                    <p className="mt-1.5 text-amber-200/80">
                      Maximum confirmed limit: <strong>{campaign.maxBookings}</strong>. Connect
                      PostgreSQL via <code className="font-mono">DATABASE_URL</code> to display real-time
                      confirmed and remaining launch slots (never fabricated).
                    </p>
                  </div>
                ) : (
                  <div className="mt-5">
                    <div className="grid grid-cols-3 gap-3 text-center">
                      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                        <p className="font-mono text-2xl font-bold text-white">
                          {campaign.maxBookings}
                        </p>
                        <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                          Max Spots
                        </p>
                      </div>
                      <div className="rounded-xl border border-violet-400/25 bg-violet-500/10 p-3">
                        <p className="font-mono text-2xl font-bold text-violet-200">
                          {campaign.confirmedBookings}
                        </p>
                        <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-violet-300">
                          Confirmed
                        </p>
                      </div>
                      <div className="rounded-xl border border-emerald-400/25 bg-emerald-500/10 p-3">
                        <p className="font-mono text-2xl font-bold text-emerald-200">
                          {campaign.remainingBookings}
                        </p>
                        <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-emerald-300">
                          Remaining
                        </p>
                      </div>
                    </div>

                    <div className="mt-5">
                      <div className="mb-1.5 flex items-center justify-between font-mono text-[11px] text-slate-400">
                        <span>Verified bookings</span>
                        <span>{filledPct}% claimed</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: `${filledPct}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                          className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-400 to-sky-400"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <p className="mt-5 text-[11px] leading-relaxed text-slate-400">
                  Only verified {formatINR(campaign.advancePaise, { showDecimals: true })} advance
                  payments reserve a slot via transaction-safe locking. Enquiries and incomplete
                  payments never count toward the limit.
                </p>
              </div>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Our Services Section (3 main tiers)                                        */
/* -------------------------------------------------------------------------- */

const SERVICE_CARDS = [
  {
    id: '2d',
    icon: Layers,
    eyebrow: 'Clean & Crisp',
    title: '2D Portfolio',
    description:
      'Purpose-built, ultra-fast responsive websites engineered for students, freshers, and professionals targeting placements and client outreach.',
    features: ['Tailored visual hierarchy', 'Projects & resume showcase', 'Mobile-first speed', 'Source code included'],
    glow: 'rgba(139, 92, 246, 0.25)',
    accent: 'from-violet-500/25 to-indigo-500/15 text-violet-300 border-violet-400/30',
    href: '/services#2d',
  },
  {
    id: 'animated',
    icon: Sparkles,
    eyebrow: 'Motion-Driven',
    title: 'Animated Portfolio',
    description:
      'Editorial storytelling elevated with GSAP ScrollTrigger choreography, interactive tilt cards, magnetic controls, and smooth micro-transitions.',
    features: ['Scroll-linked motion sequences', 'Interactive case studies', 'Working contact form', 'SEO & OG ready'],
    glow: 'rgba(99, 102, 241, 0.28)',
    accent: 'from-fuchsia-500/25 to-violet-500/15 text-fuchsia-200 border-fuchsia-400/30',
    href: '/services#animated',
  },
  {
    id: '3d',
    icon: Box,
    eyebrow: 'Flagship WebGL',
    title: 'Interactive 3D Portfolio',
    description:
      'Unforgettable Three.js & React Three Fiber spatial experiences with reactive lighting, adaptive mobile tiers, and graceful WebGL fallbacks.',
    features: ['Custom 3D hero environment', 'Mouse & touch interactivity', 'Scroll camera transitions', 'Adaptive GPU performance'],
    glow: 'rgba(56, 189, 248, 0.26)',
    accent: 'from-sky-500/25 to-violet-500/15 text-sky-200 border-sky-400/30',
    href: '/services#3d',
  },
];

export function ServicesSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <StudioBadge tone="blue">Our Services</StudioBadge>
        <AnimatedHeading as="h2" className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Crafted Across Every Dimension of the Web.
        </AnimatedHeading>
        <p className="mt-4 text-base text-slate-400">
          We build websites for you — no templates to wrestle with, no coding courses. Choose the
          depth of craft that matches your ambition.
        </p>
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-3">
        {SERVICE_CARDS.map((svc, idx) => {
          const Icon = svc.icon;
          return (
            <ScrollReveal key={svc.id} delay={idx * 0.08}>
              <TiltCard glowColor={svc.glow} className="h-full p-7">
                <div className="flex h-full flex-col">
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        'inline-flex h-12 w-12 items-center justify-center rounded-2xl border bg-gradient-to-br',
                        svc.accent
                      )}
                    >
                      <Icon className="h-6 w-6" />
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400">
                      {svc.eyebrow}
                    </span>
                  </div>
                  <h3 className="mt-6 font-display text-2xl font-bold text-white">{svc.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-400">{svc.description}</p>
                  <ul className="mt-6 space-y-2.5 text-sm text-slate-300">
                    {svc.features.map((feat) => (
                      <li key={feat} className="flex items-center gap-2.5">
                        <Check className="h-4 w-4 shrink-0 text-violet-400" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-8">
                    <StudioButton href={svc.href} variant="secondary" size="sm" className="w-full">
                      View Details
                      <ArrowRight className="h-3.5 w-3.5" />
                    </StudioButton>
                  </div>
                </div>
              </TiltCard>
            </ScrollReveal>
          );
        })}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Featured Work — Clearly labeled original Demonstration Projects            */
/* -------------------------------------------------------------------------- */

function ProjectPreviewVisual({ slug }: { slug: string }) {
  if (slug.includes('designer')) {
    return (
      <div className="relative h-52 w-full overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-[#1b1033] via-[#111226] to-[#0c1a30] p-5">
        <div className="flex items-center justify-between">
          <Palette className="h-5 w-5 text-fuchsia-300" />
          <span className="font-mono text-[10px] uppercase tracking-wider text-fuchsia-200/80">Motion Editorial</span>
        </div>
        <div className="mt-6 space-y-2">
          <div className="h-5 w-3/4 rounded bg-gradient-to-r from-fuchsia-300/90 to-violet-300/70" />
          <div className="h-2.5 w-1/2 rounded bg-white/25" />
        </div>
        <div className="mt-7 grid grid-cols-3 gap-2.5">
          <div className="h-16 rounded-lg border border-fuchsia-400/25 bg-fuchsia-500/15" />
          <div className="h-16 rounded-lg border border-violet-400/25 bg-violet-500/15 translate-y-2" />
          <div className="h-16 rounded-lg border border-sky-400/25 bg-sky-500/15" />
        </div>
      </div>
    );
  }
  if (slug.includes('3d')) {
    return (
      <div className="relative flex h-52 w-full items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-[#0c1330] via-[#130f2b] to-[#070b18]">
        <div className="h-32 w-32 rounded-full border border-sky-400/35 [transform:rotateX(65deg)]" />
        <div className="animate-spin-slow absolute h-40 w-40 rounded-full border border-dashed border-violet-400/35" />
        <div className="absolute flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-300/40 bg-gradient-to-br from-violet-600/40 to-sky-500/35 shadow-[0_0_40px_rgba(139,92,246,0.55)]">
          <Box className="h-7 w-7 text-white" />
        </div>
        <span className="absolute right-4 top-4 font-mono text-[10px] uppercase tracking-wider text-sky-300">
          WebGL / R3F
        </span>
      </div>
    );
  }
  return (
    <div className="relative h-52 w-full overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-[#0c1022] via-[#0a0f1d] to-[#080d18] p-5 font-mono">
      <div className="flex items-center justify-between text-[10px] text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          arjun-systems.dev
        </span>
        <Code2 className="h-4 w-4 text-sky-300" />
      </div>
      <div className="mt-5 space-y-2 text-[11px]">
        <p className="text-violet-300">$ arch --profile systems</p>
        <p className="text-slate-300">&gt; distributed-kv-engine  [Go · Raft]</p>
        <p className="text-slate-400">&gt; telemetry-collector   [Rust · gRPC]</p>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-2.5">
        <div className="rounded-lg border border-white/10 bg-white/[0.04] p-2.5">
          <p className="text-[9px] uppercase text-slate-500">Layout</p>
          <p className="mt-0.5 text-xs text-white">2D Crisp Grid</p>
        </div>
        <div className="rounded-lg border border-violet-400/25 bg-violet-500/10 p-2.5">
          <p className="text-[9px] uppercase text-violet-300">Focus</p>
          <p className="mt-0.5 text-xs text-white">Engineering Depth</p>
        </div>
      </div>
    </div>
  );
}

export function FeaturedWorkSection({ projects }: { projects: PublicProject[] }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <StudioBadge tone="violet">Featured Work</StudioBadge>
          <AnimatedHeading as="h2" className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Original Demonstration Portfolios.
          </AnimatedHeading>
          <p className="mt-3 text-sm text-slate-400 sm:text-base">
            These interactive concepts demonstrate our design and engineering tiers. We clearly label
            demonstration builds until verified client projects are published.
          </p>
        </div>
        <StudioButton href="/work" variant="secondary" size="md">
          Explore All Demos
          <ArrowRight className="h-4 w-4" />
        </StudioButton>
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-3">
        {projects.slice(0, 3).map((project, idx) => (
          <ScrollReveal key={project.id} delay={idx * 0.08}>
            <TiltCard className="flex h-full flex-col p-5" maxTilt={5}>
              <ProjectPreviewVisual slug={project.slug} />
              <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-violet-300">
                  {project.category}
                </span>
                {project.isDemo && (
                  <span className="rounded-full border border-amber-400/30 bg-amber-500/12 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-amber-200">
                    Demonstration Project
                  </span>
                )}
              </div>
              <h3 className="mt-3 font-display text-xl font-bold text-white">{project.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{project.summary}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {project.techStack.slice(0, 4).map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-slate-300"
                  >
                    {tech}
                  </span>
                ))}
              </div>
              <div className="mt-auto pt-6">
                <StudioButton href={project.demoUrl} variant="primary" size="sm" className="w-full">
                  View Demo
                  <ArrowRight className="h-3.5 w-3.5" />
                </StudioButton>
              </div>
            </TiltCard>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* How It Works — GSAP ScrollTrigger Animated Process Timeline                */
/* -------------------------------------------------------------------------- */

const PROCESS_STEPS = [
  { icon: Lightbulb, title: 'Tell Us Your Idea', desc: 'Complete our guided order brief with your profession, design taste, projects, and resume.' },
  { icon: Palette, title: 'Choose Your Design', desc: 'Pick a 2D, Animated, 3D, or Custom tier aligned with your goals and preferred references.' },
  { icon: FileCheck2, title: 'Approve Your Quotation', desc: 'Receive a clear itemized quote, delivery timeline, and revision count before paying anything.' },
  { icon: Cpu, title: 'We Build Your Website', desc: 'After verified 50% advance payment, our studio designs and develops your personalized site.' },
  { icon: Eye, title: 'Review Your Preview', desc: 'Explore a live preview link directly in your dashboard and submit feedback or revisions.' },
  { icon: Send, title: 'Receive Your Portfolio', desc: 'Upon final approval and payment, unlock your live site link, source code ZIP, and invoice.' },
];

export function HowItWorksSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    const line = lineRef.current;
    if (!el || !line) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        line,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top 78%',
            end: 'bottom 58%',
            scrub: 0.6,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <StudioBadge tone="emerald">How It Works</StudioBadge>
        <AnimatedHeading as="h2" className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          From Idea to Live Portfolio in Six Clear Steps.
        </AnimatedHeading>
      </div>

      <div className="relative mt-14">
        {/* GSAP scroll progress beam on desktop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 right-0 top-10 hidden h-[2px] bg-white/10 lg:block"
        >
          <div
            ref={lineRef}
            className="h-full origin-left bg-gradient-to-r from-violet-500 via-fuchsia-400 to-sky-400 shadow-[0_0_16px_rgba(139,92,246,0.7)]"
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
          {PROCESS_STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <ScrollReveal key={step.title} delay={i * 0.06}>
                <div className="glass-panel glass-panel-hover relative flex h-full flex-col rounded-2xl p-5">
                  <div className="flex items-center justify-between lg:flex-col lg:items-start lg:gap-4">
                    <span className="relative z-10 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-violet-400/35 bg-[#0b0d1b] text-violet-300 shadow-lg shadow-violet-950/50">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-xs font-semibold text-slate-500">
                      0{i + 1}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-base font-bold text-white">{step.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400">{step.desc}</p>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Pricing Section (All 4 DB-editable packages)                               */
/* -------------------------------------------------------------------------- */

export function PricingSection({ packages }: { packages: PublicPackage[] }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <StudioBadge tone="violet">Pricing</StudioBadge>
        <AnimatedHeading as="h2" className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Transparent Packages. Zero Surprise Charges.
        </AnimatedHeading>
        <p className="mt-3 text-sm text-slate-400 sm:text-base">
          50% advance after quotation approval, 50% only after you review and approve your finished
          preview.
        </p>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {packages.map((pkg, idx) => (
          <ScrollReveal key={pkg.id} delay={idx * 0.06}>
            <TiltCard
              glowColor={pkg.isFeatured ? 'rgba(167, 139, 250, 0.34)' : 'rgba(99, 102, 241, 0.18)'}
              className={cn(
                'flex h-full flex-col p-6',
                pkg.isFeatured && 'metallic-border border-violet-400/40'
              )}
              maxTilt={5}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-xl font-bold text-white">{pkg.name}</h3>
                {pkg.badge && (
                  <span className="rounded-full border border-violet-400/35 bg-violet-500/18 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-violet-200">
                    {pkg.badge}
                  </span>
                )}
              </div>
              <p className="mt-2 min-h-[40px] text-xs leading-relaxed text-slate-400">
                {pkg.tagline}
              </p>

              <div className="mt-5 border-y border-white/10 py-4">
                {pkg.isCustomQuote || pkg.pricePaise === null ? (
                  <p className="font-display text-3xl font-bold text-white">Custom Quote</p>
                ) : (
                  <p className="font-display text-3xl font-bold text-gradient-studio">
                    {formatINR(pkg.pricePaise)}
                  </p>
                )}
                <p className="mt-1 font-mono text-[11px] text-slate-400">
                  Est. {pkg.deliveryDaysMin}–{pkg.deliveryDaysMax} days · {pkg.revisionLimit} revisions
                </p>
              </div>

              <ul className="mt-5 space-y-2 text-xs text-slate-300">
                {pkg.features.slice(0, 7).map((feat) => (
                  <li key={feat} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-400" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-7">
                <StudioButton
                  href={`/order?package=${pkg.slug}`}
                  variant={pkg.isFeatured ? 'primary' : 'secondary'}
                  size="sm"
                  className="w-full"
                >
                  {pkg.isCustomQuote ? 'Request Quote' : 'Select Package'}
                  <ArrowRight className="h-3.5 w-3.5" />
                </StudioButton>
              </div>
            </TiltCard>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Why FirstFolio Section                                                     */
/* -------------------------------------------------------------------------- */

const WHY_ITEMS = [
  { icon: Palette, title: 'Personalized Development', desc: 'Built specifically around your story, career stage, and target audience.' },
  { icon: Sparkles, title: 'Professional Design', desc: 'Studio-grade typography, lighting, hierarchy, and visual restraint.' },
  { icon: Smartphone, title: 'Responsive Layouts', desc: 'Polished across laptops, tablets, and mobile screens out of the box.' },
  { icon: Zap, title: 'Modern Animations', desc: 'Smooth motion that guides attention without sacrificing readability.' },
  { icon: Box, title: 'Optional 3D Experiences', desc: 'Adaptive WebGL interactivity with clean low-power fallbacks.' },
  { icon: FileCode2, title: 'Source Code Delivery', desc: 'Downloadable project archive unlocked upon final payment.' },
  { icon: Rocket, title: 'Deployment Assistance', desc: 'Guided launch on compatible hosting with SSL and domain connection.' },
  { icon: MessageSquare, title: 'Direct Communication', desc: 'Track progress, review previews, and message our team in one dashboard.' },
];

export function WhyFirstFolioSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <StudioBadge tone="blue">Why FirstFolio</StudioBadge>
        <AnimatedHeading as="h2" className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Engineered Like a Creative Tech Studio.
        </AnimatedHeading>
      </div>
      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {WHY_ITEMS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <ScrollReveal key={item.title} delay={idx * 0.04}>
              <div className="glass-panel glass-panel-hover h-full rounded-2xl p-5">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-violet-500/12 text-violet-300">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-base font-bold text-white">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{item.desc}</p>
              </div>
            </ScrollReveal>
          );
        })}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Real Testimonials (ONLY rendered if admin publishes verified records!)     */
/* -------------------------------------------------------------------------- */

export function TestimonialsSection({ testimonials }: { testimonials: PublicTestimonial[] }) {
  if (!testimonials || testimonials.length === 0) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <StudioBadge tone="emerald">Client Words</StudioBadge>
        <AnimatedHeading as="h2" className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Verified Feedback From FirstFolio Clients.
        </AnimatedHeading>
      </div>
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {testimonials.map((t) => (
          <div key={t.id} className="glass-panel rounded-2xl p-6">
            <div className="flex items-center gap-1 text-amber-300">
              {Array.from({ length: Math.max(1, Math.min(5, t.rating)) }).map((_, i) => (
                <Star key={i} className="h-3.5 w-3.5 fill-current" />
              ))}
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-200">&ldquo;{t.quote}&rdquo;</p>
            <p className="mt-5 font-display text-sm font-semibold text-white">{t.authorName}</p>
            <p className="text-xs text-slate-400">{t.authorRole}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* FAQ Accordion                                                              */
/* -------------------------------------------------------------------------- */

export function FaqSection({ faqs, showHeader = true }: { faqs: PublicFaq[]; showHeader?: boolean }) {
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

  return (
    <section className="mx-auto max-w-4xl px-4 py-20 sm:px-6 lg:px-8">
      {showHeader && (
        <div className="text-center">
          <StudioBadge tone="slate">FAQ</StudioBadge>
          <AnimatedHeading as="h2" className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Frequently Asked Questions.
          </AnimatedHeading>
        </div>
      )}

      <div className={cn('space-y-3', showHeader && 'mt-12')}>
        {faqs.map((faq) => {
          const isOpen = openId === faq.id;
          return (
            <div
              key={faq.id}
              className="glass-panel overflow-hidden rounded-2xl transition hover:border-violet-400/30"
            >
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : faq.id)}
                className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                aria-expanded={isOpen}
              >
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-violet-300/80">
                    {faq.category}
                  </span>
                  <h3 className="mt-1 font-display text-base font-semibold text-white">
                    {faq.question}
                  </h3>
                </div>
                <ChevronDown
                  className={cn(
                    'h-5 w-5 shrink-0 text-slate-400 transition-transform duration-300',
                    isOpen && 'rotate-180 text-violet-300'
                  )}
                />
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <p className="border-t border-white/5 px-6 py-4 text-sm leading-relaxed text-slate-300">
                      {faq.answer}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Final CTA                                                                  */
/* -------------------------------------------------------------------------- */

export function FinalCtaSection({
  title,
  subtitle,
  buttonLabel,
  buttonHref,
}: {
  title: string;
  subtitle: string;
  buttonLabel: string;
  buttonHref: string;
}) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <ScrollReveal>
        <div className="glass-panel metallic-border relative overflow-hidden rounded-3xl px-6 py-16 text-center sm:px-12 lg:py-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(139,92,246,0.28),transparent_60%)]"
          />
          <div className="relative z-10 mx-auto max-w-2xl">
            <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-violet-300">
              <Shield className="h-3.5 w-3.5" />
              No Charge On Enquiry
            </span>
            <AnimatedHeading
              as="h2"
              className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-5xl"
            >
              {title}
            </AnimatedHeading>
            <p className="mt-4 text-base text-slate-300">{subtitle}</p>
            <div className="mt-8 flex justify-center">
              <StudioButton href={buttonHref} variant="primary" size="lg">
                {buttonLabel}
                <ArrowRight className="h-4 w-4" />
              </StudioButton>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
