'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  LogOut,
  LayoutDashboard,
  PlusCircle,
  ExternalLink,
} from 'lucide-react';
import { FirstFolioLogo } from '@/components/brand/FirstFolioLogo';

export function DashboardTopbar({
  userName,
  userEmail,
}: {
  userName: string;
  userEmail: string;
}) {
  const router = useRouter();

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#05060e]/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link href="/" aria-label="FirstFolio Home">
            <FirstFolioLogo size="sm" />
          </Link>
          <nav className="hidden items-center gap-4 text-sm sm:flex">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 font-medium text-white hover:text-violet-300"
            >
              <LayoutDashboard className="h-4 w-4 text-violet-400" />
              My Portal
            </Link>
            <Link
              href="/order"
              className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white"
            >
              <PlusCircle className="h-4 w-4" />
              New Order
            </Link>
            <Link
              href="/work"
              className="inline-flex items-center gap-1.5 text-slate-400 hover:text-white"
            >
              Showcase
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-xs font-medium text-white">{userName}</p>
            <p className="text-[11px] text-slate-400">{userEmail}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-rose-400/50 hover:text-rose-200"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
