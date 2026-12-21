import type { Metadata } from 'next';
import { PublicShell } from '@/components/layout/PublicShell';
import { FeaturedWorkSection } from '@/components/home/HomeClientSections';
import { AnimatedHeading, StudioButton } from '@/components/animations/MotionPrimitives';
import { StudioBadge } from '@/components/ui/Primitives';
import { getPublicProjects } from '@/services/cms';
import { ArrowRight, Info } from 'lucide-react';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Our Work',
  description: 'Explore FirstFolio original demonstration portfolios showcasing 2D, animated, and interactive 3D studio craftsmanship.',
};

export default async function WorkPage() {
  const projects = await getPublicProjects();

  return (
    <PublicShell>
      <section className="mx-auto max-w-7xl px-4 pb-6 pt-16 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <StudioBadge tone="violet">Studio Showcase</StudioBadge>
          <AnimatedHeading as="h1" immediate className="mt-5 text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Interactive Demonstrations of What We Build.
          </AnimatedHeading>
          <p className="mt-4 text-base text-slate-300">
            Explore three live, original portfolio concepts built directly by FirstFolio. We label
            demonstration concepts transparently and never fabricate client case studies or
            testimonials.
          </p>
        </div>

        <div className="mt-8 flex items-start gap-3 rounded-2xl border border-amber-400/25 bg-amber-500/10 px-5 py-4 text-xs leading-relaxed text-amber-200">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            All items marked <strong>Demonstration Project</strong> are original FirstFolio concept
            portfolios created to showcase design, animation, and WebGL engineering quality.
          </p>
        </div>
      </section>

      <FeaturedWorkSection projects={projects} />

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="glass-panel flex flex-col items-start justify-between gap-6 rounded-3xl p-8 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">
              Want a portfolio tailored to your exact field?
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Every customer build is designed from scratch around your projects and goals.
            </p>
          </div>
          <StudioButton href="/order" variant="primary" size="md">
            Start My Portfolio
            <ArrowRight className="h-4 w-4" />
          </StudioButton>
        </div>
      </section>
    </PublicShell>
  );
}
