import type { Metadata } from 'next';
import Link from 'next/link';
import { Mail, Phone, MessageCircle, MapPin, ArrowRight } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { AnimatedHeading } from '@/components/animations/MotionPrimitives';
import { StudioBadge } from '@/components/ui/Primitives';
import { ContactForm } from '@/components/forms/ContactForm';
import { getPublicSettings } from '@/services/cms';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Contact the FirstFolio studio team for questions about custom portfolio websites, quotations, and support.',
};

export default async function ContactPage() {
  const settings = await getPublicSettings();

  return (
    <PublicShell>
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <StudioBadge tone="violet">Contact Studio</StudioBadge>
          <AnimatedHeading as="h1" immediate className="mt-5 text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Let&apos;s Talk About Your Portfolio.
          </AnimatedHeading>
          <p className="mt-4 text-base text-slate-300">
            Have a question before submitting your order brief? Send us a message and our team will
            get back to you. Ready to start? Use our guided{' '}
            <Link href="/order" className="text-violet-300 underline underline-offset-4 hover:text-white">
              Order Your Portfolio
            </Link>{' '}
            wizard for the fastest quotation.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="glass-panel rounded-2xl p-6 space-y-5">
              <h2 className="font-display text-xl font-bold text-white">Studio Details</h2>
              <div className="space-y-4 text-sm text-slate-300">
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 text-violet-400" />
                  <div>
                    <p className="text-xs uppercase tracking-wider text-slate-500">Email</p>
                    <a href={`mailto:${settings.contactEmail}`} className="hover:text-white break-all">
                      {settings.contactEmail}
                    </a>
                  </div>
                </div>
                {settings.contactPhone && (
                  <div className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-4 w-4 text-violet-400" />
                    <div>
                      <p className="text-xs uppercase tracking-wider text-slate-500">Phone</p>
                      <a href={`tel:${settings.contactPhone}`} className="hover:text-white">
                        {settings.contactPhone}
                      </a>
                    </div>
                  </div>
                )}
                {settings.whatsappNumber && (
                  <div className="flex items-start gap-3">
                    <MessageCircle className="mt-0.5 h-4 w-4 text-emerald-400" />
                    <div>
                      <p className="text-xs uppercase tracking-wider text-slate-500">WhatsApp</p>
                      <a
                        href={`https://wa.me/${settings.whatsappNumber.replace(/[^\d]/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-white"
                      >
                        {settings.whatsappNumber}
                      </a>
                    </div>
                  </div>
                )}
                {settings.address && (
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 text-violet-400" />
                    <div>
                      <p className="text-xs uppercase tracking-wider text-slate-500">Location</p>
                      <p>{settings.address}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <Link
              href="/order"
              className="glass-panel glass-panel-hover flex items-center justify-between rounded-2xl border-violet-400/30 p-6"
            >
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-violet-300">
                  Faster Option
                </p>
                <p className="mt-1 font-display text-lg font-bold text-white">
                  Submit Full Portfolio Brief
                </p>
              </div>
              <ArrowRight className="h-5 w-5 text-violet-300" />
            </Link>
          </div>

          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
