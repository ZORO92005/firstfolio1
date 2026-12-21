import type { Metadata } from 'next';
import { Check, X } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { LaunchOfferSection, PricingSection } from '@/components/home/HomeClientSections';
import { AnimatedHeading } from '@/components/animations/MotionPrimitives';
import { StudioBadge } from '@/components/ui/Primitives';
import { getPublicPackages, getSafeLaunchCampaign } from '@/services/cms';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Pricing',
  description: 'Transparent custom portfolio website pricing — Starter Folio, Pro Folio, 3D Experience, Custom Folio, and the ₹299 Launch Offer.',
};

const COMPARE_ROWS = [
  { label: 'Personalized Responsive Design', vals: ['Yes', 'Yes', 'Yes', 'Yes'] },
  { label: 'GSAP Scroll Animations', vals: ['Basic', 'Full Suite', 'Full Suite', 'Custom'] },
  { label: 'Interactive Three.js / WebGL 3D', vals: ['—', '—', 'Yes', 'Optional'] },
  { label: 'Working Contact Form', vals: ['Optional', 'Yes', 'Yes', 'Yes'] },
  { label: 'Custom Backend / CMS', vals: ['—', '—', 'Quotable', 'Yes'] },
  { label: 'Source Code Handover', vals: ['After final pay', 'After final pay', 'After final pay', 'After final pay'] },
  { label: 'Payment Split', vals: ['50% / 50%', '50% / 50%', '50% / 50%', 'Milestone / 50-50'] },
];

export default async function PricingPage() {
  const [packages, campaign] = await Promise.all([
    getPublicPackages(),
    getSafeLaunchCampaign(),
  ]);

  return (
    <PublicShell>
      <section className="mx-auto max-w-7xl px-4 pb-6 pt-16 text-center sm:px-6 lg:px-8">
        <StudioBadge tone="violet">Packages &amp; Offer</StudioBadge>
        <AnimatedHeading as="h1" immediate className="mx-auto mt-5 max-w-3xl text-4xl font-bold tracking-tight text-white sm:text-5xl">
          Simple Pricing Built Around Real Craft.
        </AnimatedHeading>
        <p className="mx-auto mt-4 max-w-2xl text-base text-slate-400">
          Every package starts with a zero-obligation order brief. You only pay the advance after
          reviewing and accepting your written quotation.
        </p>
      </section>

      <LaunchOfferSection campaign={campaign} />
      <PricingSection packages={packages} />

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="glass-panel overflow-hidden rounded-3xl">
          <div className="border-b border-white/10 px-6 py-5">
            <h2 className="font-display text-xl font-bold text-white">Package Comparison</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-white/10 bg-white/[0.02] font-mono text-[11px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-6 py-4">Feature</th>
                  <th className="px-4 py-4">Starter Folio</th>
                  <th className="px-4 py-4 text-violet-300">Pro Folio</th>
                  <th className="px-4 py-4 text-sky-300">3D Experience</th>
                  <th className="px-4 py-4">Custom Folio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {COMPARE_ROWS.map((row) => (
                  <tr key={row.label} className="hover:bg-white/[0.02]">
                    <td className="px-6 py-3.5 font-medium text-slate-200">{row.label}</td>
                    {row.vals.map((val, i) => (
                      <td key={i} className="px-4 py-3.5 text-slate-300">
                        {val === 'Yes' ? (
                          <span className="inline-flex items-center gap-1.5 text-emerald-300">
                            <Check className="h-4 w-4" /> Yes
                          </span>
                        ) : val === '—' ? (
                          <span className="inline-flex items-center gap-1 text-slate-500">
                            <X className="h-3.5 w-3.5" />
                          </span>
                        ) : (
                          val
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
