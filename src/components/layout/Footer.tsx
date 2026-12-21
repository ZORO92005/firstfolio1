import Link from 'next/link';
import { Mail, Phone, MapPin, MessageCircle } from 'lucide-react';
import { FirstFolioLogo } from '@/components/brand/FirstFolioLogo';
import type { PublicSettings } from '@/services/cms';

/**
 * Public footer. Intentionally does NOT link to `/control-center`.
 */
export function Footer({ settings }: { settings: PublicSettings }) {
  const year = new Date().getFullYear();
  const socials = Object.entries(settings.socialLinks || {}).filter(([, url]) => Boolean(url));

  return (
    <footer className="relative mt-24 border-t border-white/10 bg-[#04050b]/90">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-500/50 to-transparent" />
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-4">
          <div className="space-y-4 lg:col-span-1">
            <FirstFolioLogo size="md" logoUrl={settings.logoUrl} />
            <p className="text-sm font-medium text-violet-300">{settings.tagline}</p>
            <p className="text-sm leading-relaxed text-slate-400">
              We are a custom portfolio website development studio. Tell us your story and goals —
              our team personally designs, builds, and delivers your finished digital identity.
            </p>
          </div>

          <div>
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-slate-300">
              Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li><Link href="/" className="transition hover:text-white">Home</Link></li>
              <li><Link href="/work" className="transition hover:text-white">Our Work</Link></li>
              <li><Link href="/pricing" className="transition hover:text-white">Pricing</Link></li>
              <li><Link href="/process" className="transition hover:text-white">Our Process</Link></li>
              <li><Link href="/about" className="transition hover:text-white">About Us</Link></li>
              <li><Link href="/faq" className="transition hover:text-white">FAQ</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-slate-300">
              Services &amp; Account
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li><Link href="/services#2d" className="transition hover:text-white">2D Portfolio Websites</Link></li>
              <li><Link href="/services#animated" className="transition hover:text-white">Animated Portfolios</Link></li>
              <li><Link href="/services#3d" className="transition hover:text-white">Interactive 3D Portfolios</Link></li>
              <li><Link href="/services#custom" className="transition hover:text-white">Custom Development</Link></li>
              <li><Link href="/order" className="transition hover:text-white">Order Your Portfolio</Link></li>
              <li><Link href="/dashboard" className="transition hover:text-white">Customer Dashboard</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-slate-300">
              Contact Studio
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-violet-400" />
                <a href={`mailto:${settings.contactEmail}`} className="transition hover:text-white break-all">
                  {settings.contactEmail}
                </a>
              </li>
              {settings.contactPhone && (
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-violet-400" />
                  <a href={`tel:${settings.contactPhone}`} className="transition hover:text-white">
                    {settings.contactPhone}
                  </a>
                </li>
              )}
              {settings.whatsappNumber && (
                <li className="flex items-center gap-2.5">
                  <MessageCircle className="h-4 w-4 shrink-0 text-emerald-400" />
                  <a
                    href={`https://wa.me/${settings.whatsappNumber.replace(/[^\d]/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition hover:text-white"
                  >
                    WhatsApp Studio
                  </a>
                </li>
              )}
              {settings.address && (
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
                  <span>{settings.address}</span>
                </li>
              )}
            </ul>

            {socials.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {socials.map(([platform, url]) => (
                  <a
                    key={platform}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium capitalize text-slate-300 transition hover:border-violet-400/50 hover:text-white"
                  >
                    {platform}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-slate-500 sm:flex-row">
          <p>
            © {year} {settings.brandName}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <Link href="/privacy-policy" className="transition hover:text-slate-200">
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition hover:text-slate-200">
              Terms &amp; Conditions
            </Link>
            <Link href="/contact" className="transition hover:text-slate-200">
              Support
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
