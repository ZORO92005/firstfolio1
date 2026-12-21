import type { Metadata } from 'next';
import { PublicShell } from '@/components/layout/PublicShell';
import { AnimatedHeading } from '@/components/animations/MotionPrimitives';
import { StudioBadge } from '@/components/ui/Primitives';
import { FaqFilterClient } from '@/components/faq/FaqFilterClient';
import { getPublicFaqs } from '@/services/cms';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'FAQ',
  description: 'Answers to common questions about FirstFolio pricing, the ₹299 Launch Offer, revisions, source code, hosting, and 3D portfolios.',
};

export default async function FaqPage() {
  const faqs = await getPublicFaqs();
  return (
    <PublicShell>
      <section className="mx-auto max-w-4xl px-4 pb-8 pt-16 text-center sm:px-6 lg:px-8">
        <StudioBadge tone="violet">Support Knowledge</StudioBadge>
        <AnimatedHeading as="h1" immediate className="mt-5 text-4xl font-bold tracking-tight text-white sm:text-5xl">
          Everything You Need to Know.
        </AnimatedHeading>
        <p className="mt-4 text-base text-slate-400">
          Straight answers on pricing, workflow, revisions, deployment, ownership, and security.
        </p>
      </section>
      <FaqFilterClient faqs={faqs} />
    </PublicShell>
  );
}
