import type { Metadata } from 'next';
import { PublicShell } from '@/components/layout/PublicShell';

export const metadata: Metadata = {
  title: 'Privacy Policy',
};

export default function PrivacyPolicyPage() {
  return (
    <PublicShell>
      <article className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-violet-300">Legal</p>
        <h1 className="mt-3 font-display text-4xl font-bold text-white">Privacy Policy</h1>
        <p className="mt-2 text-xs text-slate-500">Last updated: December 2026</p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-300">
          <section className="glass-panel rounded-2xl p-6 space-y-2">
            <h2 className="font-display text-lg font-semibold text-white">1. Information We Collect</h2>
            <p>
              When you register, submit an enquiry, or order a custom portfolio website on FirstFolio,
              we collect only the information needed to deliver your service: name, email, phone and
              WhatsApp number, profession, organization, design preferences, and optional project assets
              such as resumes, photos, screenshots, and logos.
            </p>
          </section>
          <section className="glass-panel rounded-2xl p-6 space-y-2">
            <h2 className="font-display text-lg font-semibold text-white">2. Private Document Protection</h2>
            <p>
              Uploaded customer files are validated (extension, MIME type, size, and binary signature)
              and stored in private storage outside publicly accessible web directories. Only the
              authenticated file owner and authorized FirstFolio administrators may download them.
            </p>
          </section>
          <section className="glass-panel rounded-2xl p-6 space-y-2">
            <h2 className="font-display text-lg font-semibold text-white">3. Payments &amp; Security</h2>
            <p>
              Online payments are processed through third-party payment gateways such as Razorpay.
              FirstFolio never stores card numbers, CVVs, or UPI PINs. Session cookies are HttpOnly and
              passwords are stored using salted scrypt cryptographic hashes.
            </p>
          </section>
          <section className="glass-panel rounded-2xl p-6 space-y-2">
            <h2 className="font-display text-lg font-semibold text-white">4. Data Sharing &amp; Retention</h2>
            <p>
              We do not sell or rent customer personal information. Order history, invoices, and audit
              logs are retained for legal accounting and support purposes. You may request account or
              file removal via our Contact page once active orders are completed.
            </p>
          </section>
        </div>
      </article>
    </PublicShell>
  );
}
