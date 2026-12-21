'use client';

import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import { ArrowRight, Compass, Sparkles, ShieldCheck, Layers } from 'lucide-react';
import { AnimatedHeading, StudioButton } from '@/components/animations/MotionPrimitives';
import { Scene3DLoader } from '@/components/loaders/Skeletons';

const HeroScene = dynamic(
  () => import('@/components/three/HeroScene').then((m) => m.HeroScene),
  {
    ssr: false,
    loading: () => <Scene3DLoader label="Loading 3D studio stage" />,
  }
);

export function HeroSection({
  headline,
  subtitle,
  tagline,
  badgeText,
  primaryCtaLabel,
  primaryCtaHref,
  secondaryCtaLabel,
  secondaryCtaHref,
}: {
  headline: string;
  subtitle: string;
  tagline: string;
  badgeText: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
}) {
  return (
    <section className="relative flex min-h-[calc(100svh-104px)] items-center overflow-hidden border-b border-white/[0.06] bg-studio-grid">
      {/* Ambient studio lighting pools */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-16 h-[480px] w-[480px] rounded-full bg-violet-600/18 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 bottom-8 h-[420px] w-[420px] rounded-full bg-blue-600/16 blur-[120px]"
      />

      {/* Full-bleed interactive 3D background stage on desktop; dimmed backdrop omitted on mobile so copy stays razor sharp */}
      <div className="pointer-events-none absolute inset-0 z-0 hidden lg:left-[38%] lg:block lg:pointer-events-auto">
        <HeroScene />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#04040a] via-[#04040a]/30 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#04040a] to-transparent"
        />
      </div>

      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
        <div className="lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-3.5 py-1.5 backdrop-blur-md"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-violet-300" />
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-violet-200">
              {badgeText}
            </span>
          </motion.div>

          <AnimatedHeading
            as="h1"
            immediate
            className="mt-6 text-4xl font-bold leading-[1.06] tracking-tight text-white sm:text-5xl lg:text-[62px]"
          >
            {headline}
          </AnimatedHeading>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg"
          >
            {subtitle}
          </motion.p>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45, delay: 0.22 }}
            className="mt-3 font-mono text-xs uppercase tracking-[0.2em] text-violet-300/90"
          >
            {tagline}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.28 }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <StudioButton href={primaryCtaHref} variant="primary" size="lg">
              <Sparkles className="h-4 w-4" />
              {primaryCtaLabel}
              <ArrowRight className="h-4 w-4" />
            </StudioButton>
            <StudioButton href={secondaryCtaHref} variant="secondary" size="lg">
              <Compass className="h-4 w-4" />
              {secondaryCtaLabel}
            </StudioButton>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.36 }}
            className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/10 pt-6 text-xs text-slate-400"
          >
            <span className="inline-flex items-center gap-2">
              <Layers className="h-4 w-4 text-violet-400" />
              Done-for-you custom design &amp; build
            </span>
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-sky-400" />
              Source code &amp; deployment handover
            </span>
          </motion.div>
        </div>

        {/* Dedicated non-overlapping 3D showcase frame on mobile & tablet */}
        <div className="h-[300px] w-full sm:h-[360px] lg:hidden">
          <HeroScene />
        </div>

        {/* Right spacing column lets the full-bleed desktop 3D scene breathe cleanly */}
        <div className="hidden lg:col-span-5 lg:block" aria-hidden="true">
          <div className="h-[420px] w-full" />
        </div>
      </div>

      {/* Subtle scroll indicator */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-5 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1.5 sm:flex"
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-slate-500">
          Scroll to explore
        </span>
        <div className="flex h-6 w-4 justify-center rounded-full border border-white/20 p-1">
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            className="h-1.5 w-1 rounded-full bg-violet-400"
          />
        </div>
      </div>
    </section>
  );
}
