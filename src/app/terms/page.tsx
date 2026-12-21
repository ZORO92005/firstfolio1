import type { Metadata } from 'next';
import { PublicShell } from '@/components/layout/PublicShell';

export const metadata: Metadata = {
  title: 'Terms & Conditions',
};

export default function TermsPage() {
  return (
    <PublicShell>
      <article className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-violet-300">Legal</p>
        <h1 className="mt-3 font-display text-4xl font-bold text-white">Terms &amp; Conditions</h1>
        <p className="mt-2 text-xs text-slate-500">Last updated: December 2026</p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-300">
          <section className="glass-panel rounded-2xl p-6 space-y-2">
            <h2 className="font-display text-lg font-semibold text-white">1. Scope of Service</h2>
            <p>
              FirstFolio is a custom portfolio website development studio. Submitting an order brief
              does not constitute a binding payment obligation. Development begins only after you
              accept a written quotation and your advance payment is verified server-side.
            </p>
          </section>
          <section className="glass-panel rounded-2xl p-6 space-y-2">
            <h2 className="font-display text-lg font-semibold text-white">2. Payment Terms</h2>
            <p>
              Standard packages follow a 50% advance / 50% final payment schedule upon preview approval.
              The ₹299 Launch Offer requires ₹149.50 advance and ₹149.50 final payment. All online
              transactions must pass server-side signature verification or documented manual studio
              verification before an order is marked confirmed or paid.
            </p>
          </section>
          <section className="glass-panel rounded-2xl p-6 space-y-2">
            <h2 className="font-display text-lg font-semibold text-white">3. ₹299 Launch Offer Terms</h2>
            <p>
              The ₹299 Launch Offer is strictly capped at the first 100 confirmed customers with
              verified advance payments. Enquiries, abandoned checkouts, and incomplete payments do not
              reserve slots. It covers a personalized responsive 2D portfolio with one revision round
              and excludes custom 3D scenes, advanced animations, custom domains, paid hosting,
              third-party services, backend integrations, and extra revisions unless quoted separately.
            </p>
          </section>
          <section className="glass-panel rounded-2xl p-6 space-y-2">
            <h2 className="font-display text-lg font-semibold text-white">4. Source Code &amp; Delivery</h2>
            <p>
              Final source code ZIP archives are unlocked inside the Customer Dashboard only after all
              payment requirements are fulfilled (unless explicitly authorized by a FirstFolio
              administrator). Deployment assistance is provided subject to compatibility with the
              customer&apos;s chosen hosting provider.
            </p>
          </section>
          <section className="glass-panel rounded-2xl p-6 space-y-2">
            <h2 className="font-display text-lg font-semibold text-white">5. Revisions &amp; Customer Content</h2>
            <p>
              Customers represent that they have rights to all resumes, images, logos, and text
              submitted to FirstFolio. Included revision counts are listed on each package and
              quotation; scope additions requested outside the quotation are priced separately.
            </p>
          </section>
        </div>
      </article>
    </PublicShell>
  );
}
