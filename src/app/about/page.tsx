import type { Metadata } from 'next';
import { GraduationCap, Code2, Palette, Briefcase, Rocket, Sparkles, ArrowRight } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { AnimatedHeading, StudioButton } from '@/components/animations/MotionPrimitives';
import { StudioBadge } from '@/components/ui/Primitives';
import { getPageContentMap } from '@/services/cms';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'About Us',
  description: 'Learn about FirstFolio — the custom portfolio website development studio dedicated to crafting distinctive digital identities.',
};

const AUDIENCE = [
  { icon: GraduationCap, label: 'College Students & Freshers' },
  { icon: Code2, label: 'Software & Web Developers' },
  { icon: Palette, label: 'UI/UX & Graphic Designers' },
  { icon: Briefcase, label: 'Working Professionals & Job Seekers' },
  { icon: Sparkles, label: 'Freelancers & Creators' },
  { icon: Rocket, label: 'Founders & Entrepreneurs' },
];

export default async function AboutPage() {
  const content = await getPageContentMap('about');
  const mission = content['mission'];

  return (
    <PublicShell>
      <section className="mx-auto max-w-5xl px-4 pb-16 pt-16 sm:px-6 lg:px-8">
        <StudioBadge tone="violet">About FirstFolio</StudioBadge>
        <AnimatedHeading as="h1" immediate className="mt-5 text-4xl font-bold tracking-tight text-white sm:text-5xl">
          {mission?.title || 'We Build Your Digital Identity — You Focus on Your Craft.'}
        </AnimatedHeading>
        <p className="mt-5 text-lg font-medium text-violet-200">
          {mission?.subtitle || 'FirstFolio is a dedicated custom portfolio website development studio.'}
        </p>
        <p className="mt-4 text-base leading-relaxed text-slate-300">
          {mission?.body ||
            'Students, freshers, developers, designers, freelancers, and creators come to us with their story, projects, and goals. Our team personally architects, designs, animates, and delivers the finished website — complete with source code and deployment guidance. We do not sell coding courses or DIY templates.'}
        </p>

        <div className="mt-14 glass-panel rounded-3xl p-8">
          <h2 className="font-display text-2xl font-bold text-white">Who We Build For</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {AUDIENCE.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-sm font-medium text-slate-200">{item.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <div className="glass-panel rounded-2xl p-6">
            <h3 className="font-display text-lg font-bold text-white">What We Promise</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li>• Honest pricing &amp; written quotations before payment.</li>
              <li>• Real availability counts — zero fake scarcity or reviews.</li>
              <li>• Direct studio communication inside your dashboard.</li>
              <li>• Complete privacy for your resume and uploaded assets.</li>
            </ul>
          </div>
          <div className="glass-panel rounded-2xl p-6">
            <h3 className="font-display text-lg font-bold text-white">What We Are Not</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li>• Not a coding bootcamp or course platform.</li>
              <li>• Not a drag-and-drop template marketplace.</li>
              <li>• Not a generic clone factory — every portfolio is personalized.</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex justify-center">
          <StudioButton href="/order" variant="primary" size="lg">
            Work With FirstFolio
            <ArrowRight className="h-4 w-4" />
          </StudioButton>
        </div>
      </section>
    </PublicShell>
  );
}
