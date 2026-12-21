'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ArrowUpRight, Sparkles, User, LayoutDashboard } from 'lucide-react';
import { FirstFolioLogo } from '@/components/brand/FirstFolioLogo';
import { StudioButton } from '@/components/animations/MotionPrimitives';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/services', label: 'Services' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/work', label: 'Our Work' },
  { href: '/process', label: 'Process' },
  { href: '/about', label: 'About' },
  { href: '/faq', label: 'FAQ' },
  { href: '/contact', label: 'Contact' },
];

export function AnnouncementBar({
  enabled,
  text,
  href,
}: {
  enabled: boolean;
  text: string;
  href: string;
}) {
  if (!enabled || !text) return null;
  return (
    <div className="relative z-50 border-b border-violet-400/20 bg-gradient-to-r from-[#180d33] via-[#121633] to-[#0d223b]">
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-2 text-center text-xs sm:text-[13px]">
        <Sparkles className="h-3.5 w-3.5 shrink-0 text-violet-300" aria-hidden="true" />
        <span className="font-medium text-slate-100">{text}</span>
        <Link
          href={href || '/pricing#launch-offer'}
          className="ml-1 inline-flex items-center gap-0.5 whitespace-nowrap font-semibold text-violet-300 underline decoration-violet-400/50 underline-offset-4 transition hover:text-white"
        >
          Offer Details
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}

export function Navbar({
  logoUrl,
  isAuthenticated = false,
}: {
  logoUrl?: string | null;
  isAuthenticated?: boolean;
}) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <header
      className={cn(
        'sticky top-0 z-40 transition-all duration-300',
        scrolled
          ? 'border-b border-white/10 bg-[#05060e]/85 backdrop-blur-xl shadow-[0_14px_40px_-20px_rgba(0,0,0,0.85)]'
          : 'border-b border-transparent bg-transparent'
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <Link href="/" className="shrink-0" aria-label="FirstFolio Home">
          <FirstFolioLogo size="md" scrollReactive logoUrl={logoUrl} />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {NAV_LINKS.map((item, idx) => {
            const active = pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <motion.div
                key={item.href}
                initial={{ opacity: 0.72, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.02 * idx, duration: 0.28 }}
              >
                <Link
                  href={item.href}
                  className={cn(
                    'group relative inline-flex items-center px-3 py-2 text-sm font-medium transition-colors',
                    active ? 'text-white' : 'text-slate-300 hover:text-white'
                  )}
                >
                  <span>{item.label}</span>
                  {active ? (
                    <motion.span
                      layoutId="ff-nav-active"
                      className="absolute bottom-1 left-3 right-3 h-[2px] rounded-full bg-gradient-to-r from-violet-400 to-sky-400"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    />
                  ) : (
                    <span className="absolute bottom-1 left-3 right-3 h-[1.5px] origin-left scale-x-0 rounded-full bg-gradient-to-r from-violet-400/70 to-sky-400/70 transition-transform duration-300 group-hover:scale-x-100" />
                  )}
                </Link>
              </motion.div>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="hidden items-center gap-2.5 lg:flex">
          {isAuthenticated ? (
            <StudioButton href="/dashboard" variant="secondary" size="sm">
              <LayoutDashboard className="h-3.5 w-3.5" />
              Dashboard
            </StudioButton>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
            >
              <User className="h-3.5 w-3.5" />
              Sign In
            </Link>
          )}
          <StudioButton href="/order" variant="primary" size="sm">
            Build My Portfolio
          </StudioButton>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white transition hover:border-violet-400/50 lg:hidden"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-white/10 bg-[#060711]/95 backdrop-blur-2xl lg:hidden"
          >
            <nav className="flex flex-col gap-1 px-4 py-5" aria-label="Mobile navigation">
              {NAV_LINKS.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'rounded-xl px-4 py-2.5 text-sm font-medium transition',
                      active
                        ? 'bg-violet-500/15 text-white border border-violet-400/30'
                        : 'text-slate-300 hover:bg-white/5 hover:text-white'
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <div className="mt-4 flex flex-col gap-2.5 border-t border-white/10 pt-4">
                <Link
                  href={isAuthenticated ? '/dashboard' : '/login'}
                  className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-center text-sm font-medium text-white"
                >
                  {isAuthenticated ? 'Customer Dashboard' : 'Customer Login'}
                </Link>
                <StudioButton href="/order" variant="primary" size="md" className="w-full">
                  Build My Portfolio
                </StudioButton>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
