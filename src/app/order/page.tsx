import type { Metadata } from 'next';
import { PublicShell } from '@/components/layout/PublicShell';
import { AnimatedHeading } from '@/components/animations/MotionPrimitives';
import { StudioBadge } from '@/components/ui/Primitives';
import { OrderWizard } from '@/components/forms/OrderWizard';
import { getPublicPackages, getSafeLaunchCampaign } from '@/services/cms';
import { getSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Order Your Portfolio',
  description: 'Submit your custom portfolio website brief in 8 quick steps. No payment charged until you approve your quotation.',
};

export default async function OrderPage({
  searchParams,
}: {
  searchParams: Promise<{ package?: string; offer?: string }>;
}) {
  const [params, packages, campaign, session] = await Promise.all([
    searchParams,
    getPublicPackages(),
    getSafeLaunchCampaign(),
    getSession(),
  ]);

  return (
    <PublicShell>
      <section className="mx-auto max-w-5xl px-4 pb-20 pt-14 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <StudioBadge tone="violet">Order Brief</StudioBadge>
          <AnimatedHeading as="h1" immediate className="mt-4 text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Order Your Custom Portfolio.
          </AnimatedHeading>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-400 sm:text-base">
            Share your details, style direction, sections, and assets. We&apos;ll send a transparent
            quotation before any payment starts.
          </p>
        </div>

        <OrderWizard
          packages={packages}
          campaign={campaign}
          initialPackageSlug={params.package}
          initialOffer={params.offer}
          defaultUser={
            session
              ? { name: session.user.name, email: session.user.email, phone: session.user.phone }
              : null
          }
        />
      </section>
    </PublicShell>
  );
}
