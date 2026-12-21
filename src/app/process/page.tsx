import type { Metadata } from 'next';
import { Lightbulb, Palette, FileCheck2, Cpu, Eye, Send, ArrowRight } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { AnimatedHeading, ScrollReveal, StudioButton } from '@/components/animations/MotionPrimitives';
import { StudioBadge } from '@/components/ui/Primitives';

export const metadata: Metadata = {
  title: 'Our Process',
  description: 'See how FirstFolio turns your ideas, resume, and preferences into a finished custom portfolio website in six transparent steps.',
};

const STEPS = [
  {
    num: '01',
    icon: Lightbulb,
    title: 'Tell Us Your Idea',
    detail:
      'Fill out our 8-step Order Your Portfolio brief. Upload your resume, photo, project screenshots, and optional design references. Submitting an order request never charges you.',
    output: 'Unique Order ID & Studio Review Queue',
  },
  {
    num: '02',
    icon: Palette,
    title: 'Choose Your Design Direction',
    detail:
      'Select Basic 2D, Animated, Interactive 3D, or Custom development. Share preferred colors, dark or light theme, and tone (minimal, creative, futuristic, or professional).',
    output: 'Tailored Visual & Technical Scope',
  },
  {
    num: '03',
    icon: FileCheck2,
    title: 'Approve Your Quotation',
    detail:
      'Our team sends an itemized quotation right to your Customer Dashboard covering price, advance/final split, estimated delivery days, and revision count. Accept, reject, or request changes.',
    output: 'Signed-Off Written Quotation',
  },
  {
    num: '04',
    icon: Cpu,
    title: 'We Build Your Website',
    detail:
      'Once your verified advance payment clears (50% standard, or ₹149.50 for the Launch Offer), our designers and engineers begin custom development and keep you updated in your portal.',
    output: 'Custom Responsive Build & Progress Updates',
  },
  {
    num: '05',
    icon: Eye,
    title: 'Review Your Preview',
    detail:
      'We publish a secure preview link directly to your dashboard. Test it on your phone and laptop, leave feedback, approve it, or request refinements within your included revision rounds.',
    output: 'Approved Production Preview',
  },
  {
    num: '06',
    icon: Send,
    title: 'Receive Your Portfolio',
    detail:
      'After final payment verification, your live website URL, final invoice, and source code ZIP unlock immediately inside your dashboard alongside deployment guidance.',
    output: 'Live Website + Source Code ZIP + Invoice',
  },
];

export default function ProcessPage() {
  return (
    <PublicShell>
      <section className="mx-auto max-w-5xl px-4 pb-16 pt-16 sm:px-6 lg:px-8">
        <StudioBadge tone="emerald">How We Work</StudioBadge>
        <AnimatedHeading as="h1" immediate className="mt-5 text-4xl font-bold tracking-tight text-white sm:text-5xl">
          Six Transparent Steps From Brief to Launch.
        </AnimatedHeading>
        <p className="mt-4 max-w-2xl text-base text-slate-300">
          Every stage is tracked inside your private FirstFolio Customer Dashboard — no messy chat
          threads, no surprise bills, and full visibility from day one.
        </p>

        <div className="relative mt-14 space-y-6 before:absolute before:bottom-6 before:left-6 before:top-6 before:w-px before:bg-gradient-to-b before:from-violet-500/60 before:via-sky-500/40 before:to-emerald-500/50 sm:before:left-8">
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <ScrollReveal key={step.num} delay={i * 0.05}>
                <div className="relative flex gap-5 sm:gap-7">
                  <div className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-violet-400/35 bg-[#0a0c1b] text-violet-300 shadow-lg sm:h-16 sm:w-16">
                    <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
                  </div>
                  <div className="glass-panel flex-1 rounded-2xl p-6 sm:p-7">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
                        {step.title}
                      </h2>
                      <span className="font-mono text-xs text-violet-300">STEP {step.num}</span>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-slate-300">{step.detail}</p>
                    <p className="mt-4 inline-flex rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] text-emerald-200">
                      Deliverable: {step.output}
                    </p>
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>

        <div className="mt-14 text-center">
          <StudioButton href="/order" variant="primary" size="lg">
            Start Step 01 — Order Your Portfolio
            <ArrowRight className="h-4 w-4" />
          </StudioButton>
        </div>
      </section>
    </PublicShell>
  );
}
