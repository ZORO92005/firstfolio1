'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  Users,
  CreditCard,
  Sparkles,
  FileEdit,
  Settings,
  ShieldAlert,
  LogOut,
  ExternalLink,
} from 'lucide-react';
import { FirstFolioLogo } from '@/components/brand/FirstFolioLogo';
import { cn } from '@/lib/utils';

const ADMIN_LINKS = [
  { href: '/control-center', label: 'Overview', icon: LayoutDashboard, exact: true },
  { href: '/control-center/orders', label: 'Orders', icon: Package },
  { href: '/control-center/customers', label: 'Customers', icon: Users },
  { href: '/control-center/payments', label: 'Payments', icon: CreditCard },
  { href: '/control-center/campaign', label: 'Launch Offer', icon: Sparkles },
  { href: '/control-center/cms', label: 'CMS & Content', icon: FileEdit },
  { href: '/control-center/settings', label: 'Settings', icon: Settings },
  { href: '/control-center/audit-logs', label: 'Audit Logs', icon: ShieldAlert },
];

export function AdminSidebar({ adminName, adminEmail }: { adminName: string; adminEmail: string }) {
  const pathname = usePathname();
  const router = useRouter();

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/control-center/login');
    router.refresh();
  };

  return (
    <aside className="flex w-full flex-col border-b border-white/10 bg-[#060711] lg:min-h-screen lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <div>
          <FirstFolioLogo size="sm" />
          <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.22em] text-violet-300">
            Control Center
          </p>
        </div>
        <Link href="/" className="text-slate-400 hover:text-white" title="View public site">
          <ExternalLink className="h-4 w-4" />
        </Link>
      </div>

      <nav className="flex flex-1 gap-1 overflow-x-auto p-3 lg:flex-col lg:overflow-x-visible">
        {ADMIN_LINKS.map((item) => {
          const Icon = item.icon;
          const active = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(item.href + '/');
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition',
                active
                  ? 'border border-violet-400/35 bg-violet-500/18 text-white'
                  : 'border border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-white'
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <p className="truncate text-xs font-medium text-white">{adminName}</p>
        <p className="truncate text-[11px] text-slate-500">{adminEmail}</p>
        <button
          type="button"
          onClick={logout}
          className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-rose-400/50 hover:text-rose-200"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
