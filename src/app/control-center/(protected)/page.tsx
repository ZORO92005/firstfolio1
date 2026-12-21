'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Users,
  Package,
  CreditCard,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  MessageSquare,
} from 'lucide-react';
import { DashboardSkeleton, ErrorRetryCard } from '@/components/loaders/Skeletons';
import { ORDER_STATUS_META, formatDateTime, formatINR } from '@/lib/utils';

interface OverviewPayload {
  stats: {
    totalCustomers: number;
    totalEnquiries: number;
    newOrders: number;
    activeProjects: number;
    completedProjects: number;
    confirmedLaunchBookings: number;
    remainingLaunchSpots: number;
    maxLaunchSpots: number;
    totalRevenuePaise: number;
    pendingPaymentsPaise: number;
  };
  integrations: {
    databaseConnected: boolean;
    razorpayConfigured: boolean;
    razorpayWebhookConfigured: boolean;
    smtpConfigured: boolean;
    storage: string;
  };
  recentAudit: Array<{ id: string; action: string; actorEmail: string | null; entityType: string; createdAt: string }>;
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    customerName: string;
    portfolioType: string;
    isLaunchOffer: boolean;
    status: string;
    createdAt: string;
  }>;
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<OverviewPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/overview', { cache: 'no-store' });
      const json = await res.json();
      if (!res.ok) setError(json.error || 'Failed to load dashboard overview.');
      else setData(json);
    } catch {
      setError('Network error loading overview.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return <DashboardSkeleton />;
  if (error || !data) {
    return <ErrorRetryCard title="Control Center Unavailable" message={error || undefined} onRetry={load} />;
  }

  const s = data.stats;
  const kpis = [
    { label: 'Total Customers', value: String(s.totalCustomers), icon: Users, color: 'text-white' },
    { label: 'Total Enquiries', value: String(s.totalEnquiries), icon: MessageSquare, color: 'text-sky-300' },
    { label: 'New Orders', value: String(s.newOrders), icon: Package, color: 'text-violet-300' },
    { label: 'Active Projects', value: String(s.activeProjects), icon: Sparkles, color: 'text-fuchsia-300' },
    { label: 'Completed / Delivered', value: String(s.completedProjects), icon: CheckCircle2, color: 'text-emerald-300' },
    {
      label: 'Launch Offer Booked',
      value: `${s.confirmedLaunchBookings} / ${s.maxLaunchSpots}`,
      sub: `${s.remainingLaunchSpots} spots remaining`,
      icon: Sparkles,
      color: 'text-violet-200',
    },
    {
      label: 'Verified Revenue',
      value: formatINR(s.totalRevenuePaise, { showDecimals: s.totalRevenuePaise % 100 !== 0 }),
      icon: CreditCard,
      color: 'text-emerald-300',
    },
    {
      label: 'Pending Payments',
      value: formatINR(s.pendingPaymentsPaise, { showDecimals: s.pendingPaymentsPaise % 100 !== 0 }),
      icon: AlertTriangle,
      color: 'text-amber-300',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-violet-300">Studio Telemetry</p>
        <h1 className="mt-1 font-display text-3xl font-bold text-white">Control Center Overview</h1>
        <p className="mt-1 text-xs text-slate-400">All figures queried live from PostgreSQL.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">{k.label}</p>
                <Icon className="h-4 w-4 text-slate-500" />
              </div>
              <p className={`mt-2 font-display text-2xl font-bold ${k.color}`}>{k.value}</p>
              {k.sub && <p className="mt-1 text-[11px] text-slate-400">{k.sub}</p>}
            </div>
          );
        })}
      </div>

      {/* Integration Status */}
      <div className="glass-panel rounded-2xl p-6">
        <h2 className="font-display text-lg font-bold text-white">Integration Readiness</h2>
        <div className="mt-4 grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['PostgreSQL Database', data.integrations.databaseConnected, 'Connected'],
            ['Razorpay Checkout', data.integrations.razorpayConfigured, data.integrations.razorpayConfigured ? 'Configured' : 'Add API keys in .env'],
            ['Razorpay Webhook', data.integrations.razorpayWebhookConfigured, data.integrations.razorpayWebhookConfigured ? 'Configured' : 'Add webhook secret'],
            ['SMTP Email', data.integrations.smtpConfigured, data.integrations.smtpConfigured ? 'Configured' : 'Unconfigured (in-app only)'],
          ].map(([label, ok, desc]) => (
            <div key={String(label)} className="rounded-xl border border-white/10 bg-[#070912] p-3.5">
              <p className="font-medium text-white">{label}</p>
              <p className={`mt-1 ${ok ? 'text-emerald-300' : 'text-amber-300'}`}>{desc}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11px] text-slate-500">Storage driver: {data.integrations.storage}</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="glass-panel rounded-2xl p-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h2 className="font-display text-lg font-bold text-white">Recent Orders</h2>
            <Link href="/control-center/orders" className="inline-flex items-center gap-1 text-xs text-violet-300 hover:text-white">
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {data.recentOrders.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-400">No orders yet.</p>
          ) : (
            <ul className="mt-3 divide-y divide-white/[0.06] text-xs">
              {data.recentOrders.map((o) => {
                const m = ORDER_STATUS_META[o.status as keyof typeof ORDER_STATUS_META];
                return (
                  <li key={o.id} className="flex items-center justify-between py-3">
                    <div>
                      <p className="font-mono font-semibold text-white">{o.orderNumber} — {o.customerName}</p>
                      <p className="text-slate-400">{o.isLaunchOffer ? 'Launch ₹299' : o.portfolioType} · {formatDateTime(o.createdAt)}</p>
                    </div>
                    <span className={`rounded-full border px-2 py-0.5 font-mono text-[10px] ${m?.badgeClass || ''}`}>
                      {m?.label || o.status}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="glass-panel rounded-2xl p-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h2 className="font-display text-lg font-bold text-white">Recent Activity</h2>
            <Link href="/control-center/audit-logs" className="inline-flex items-center gap-1 text-xs text-violet-300 hover:text-white">
              Audit Log <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {data.recentAudit.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-400">No audit entries yet.</p>
          ) : (
            <ul className="mt-3 divide-y divide-white/[0.06] text-xs">
              {data.recentAudit.slice(0, 8).map((a) => (
                <li key={a.id} className="py-2.5">
                  <p className="font-mono text-white">{a.action}</p>
                  <p className="text-slate-400">{a.actorEmail || 'system'} · {a.entityType} · {formatDateTime(a.createdAt)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
