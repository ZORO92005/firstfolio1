'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, Save } from 'lucide-react';
import { StudioButton } from '@/components/animations/MotionPrimitives';
import { DashboardSkeleton } from '@/components/loaders/Skeletons';
import { formatDateTime, formatINR } from '@/lib/utils';

interface BookingRow {
  id: string;
  bookingNumber: number;
  confirmedAt: string;
  order: { orderNumber: string; customerName: string; customerEmail: string; status: string };
  payment: { amountPaise: number; provider: string; verifiedAt: string | null };
}

export default function AdminCampaignPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [form, setForm] = useState({
    name: '',
    headline: '',
    description: '',
    launchPriceRupees: '299',
    advanceRupees: '149.5',
    finalRupees: '149.5',
    maxBookings: '100',
    isActive: true,
    startsAt: '',
    endsAt: '',
    includedText: '',
    excludedText: '',
    termsText: '',
  });

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/campaign', { cache: 'no-store' });
      const json = await res.json();
      if (res.ok && json.campaign) {
        const c = json.campaign;
        setForm({
          name: c.name,
          headline: c.headline,
          description: c.description,
          launchPriceRupees: String(c.launchPricePaise / 100),
          advanceRupees: String(c.advancePaise / 100),
          finalRupees: String(c.finalPaise / 100),
          maxBookings: String(c.maxBookings),
          isActive: Boolean(c.isActive),
          startsAt: c.startsAt ? c.startsAt.slice(0, 10) : '',
          endsAt: c.endsAt ? c.endsAt.slice(0, 10) : '',
          includedText: (c.includedFeatures || []).join('\n'),
          excludedText: (c.excludedFeatures || []).join('\n'),
          termsText: (c.terms || []).join('\n'),
        });
        setBookings(c.bookings || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch('/api/admin/campaign', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          headline: form.headline,
          description: form.description,
          launchPriceRupees: Number(form.launchPriceRupees),
          advanceRupees: Number(form.advanceRupees),
          finalRupees: Number(form.finalRupees),
          maxBookings: Number(form.maxBookings),
          isActive: form.isActive,
          startsAt: form.startsAt || null,
          endsAt: form.endsAt || null,
          eligiblePackageIds: [],
          includedFeatures: form.includedText.split('\n').map((s) => s.trim()).filter(Boolean),
          excludedFeatures: form.excludedText.split('\n').map((s) => s.trim()).filter(Boolean),
          terms: form.termsText.split('\n').map((s) => s.trim()).filter(Boolean),
        }),
      });
      const json = await res.json();
      if (!res.ok) setNotice({ type: 'err', text: json.error || 'Failed to save campaign.' });
      else {
        setNotice({ type: 'ok', text: 'Launch campaign updated live on public website.' });
        load();
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <DashboardSkeleton />;

  const inputCls = 'w-full rounded-xl border border-white/10 bg-[#070912] px-3 py-2 text-xs text-white focus:border-violet-400/60 focus:outline-none';

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-white">Launch Campaign Manager</h1>
        <p className="mt-1 text-xs text-slate-400">
          Confirmed bookings: <strong className="text-white">{bookings.length}</strong> / {form.maxBookings} (remaining: {Math.max(0, Number(form.maxBookings) - bookings.length)})
        </p>
      </div>

      {notice && (
        <div className={`flex items-center gap-2 rounded-xl border p-3 text-xs ${notice.type === 'ok' ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200' : 'border-rose-500/35 bg-rose-500/10 text-rose-200'}`}>
          {notice.type === 'ok' ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          {notice.text}
        </div>
      )}

      <form onSubmit={save} className="glass-panel rounded-2xl p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h2 className="font-display text-lg font-bold text-white">Campaign Rules &amp; Copy</h2>
          <label className="flex items-center gap-2 text-xs text-slate-200">
            <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
            Campaign Active
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1"><span className="text-xs text-slate-400">Campaign Name</span><input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label className="space-y-1"><span className="text-xs text-slate-400">Headline</span><input className={inputCls} value={form.headline} onChange={(e) => setForm({ ...form, headline: e.target.value })} /></label>
        </div>
        <label className="block space-y-1"><span className="text-xs text-slate-400">Description</span><textarea rows={3} className={inputCls} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>

        <div className="grid gap-4 sm:grid-cols-4">
          <label className="space-y-1"><span className="text-xs text-slate-400">Launch Price (₹)</span><input type="number" step="0.01" className={inputCls} value={form.launchPriceRupees} onChange={(e) => setForm({ ...form, launchPriceRupees: e.target.value })} /></label>
          <label className="space-y-1"><span className="text-xs text-slate-400">Advance (₹)</span><input type="number" step="0.01" className={inputCls} value={form.advanceRupees} onChange={(e) => setForm({ ...form, advanceRupees: e.target.value })} /></label>
          <label className="space-y-1"><span className="text-xs text-slate-400">Final (₹)</span><input type="number" step="0.01" className={inputCls} value={form.finalRupees} onChange={(e) => setForm({ ...form, finalRupees: e.target.value })} /></label>
          <label className="space-y-1"><span className="text-xs text-slate-400">Max Bookings</span><input type="number" className={inputCls} value={form.maxBookings} onChange={(e) => setForm({ ...form, maxBookings: e.target.value })} /></label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1"><span className="text-xs text-slate-400">Start Date (optional)</span><input type="date" className={inputCls} value={form.startsAt} onChange={(e) => setForm({ ...form, startsAt: e.target.value })} /></label>
          <label className="space-y-1"><span className="text-xs text-slate-400">End Date (optional)</span><input type="date" className={inputCls} value={form.endsAt} onChange={(e) => setForm({ ...form, endsAt: e.target.value })} /></label>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <label className="space-y-1"><span className="text-xs text-slate-400">Included (one per line)</span><textarea rows={5} className={inputCls} value={form.includedText} onChange={(e) => setForm({ ...form, includedText: e.target.value })} /></label>
          <label className="space-y-1"><span className="text-xs text-slate-400">Excluded (one per line)</span><textarea rows={5} className={inputCls} value={form.excludedText} onChange={(e) => setForm({ ...form, excludedText: e.target.value })} /></label>
          <label className="space-y-1"><span className="text-xs text-slate-400">Terms (one per line)</span><textarea rows={5} className={inputCls} value={form.termsText} onChange={(e) => setForm({ ...form, termsText: e.target.value })} /></label>
        </div>

        <StudioButton type="submit" variant="primary" size="md" loading={saving}>
          <Save className="h-4 w-4" /> Save Campaign Changes
        </StudioButton>
      </form>

      <div className="glass-panel rounded-2xl p-6">
        <h2 className="font-display text-lg font-bold text-white">Confirmed Launch Bookings</h2>
        {bookings.length === 0 ? (
          <p className="mt-4 text-xs text-slate-400">No verified advance bookings yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-white/[0.06] text-xs">
            {bookings.map((b) => (
              <li key={b.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <span className="font-mono font-bold text-violet-300">#{b.bookingNumber}</span>{' '}
                  <span className="font-mono text-white">{b.order.orderNumber}</span> · {b.order.customerName} ({b.order.customerEmail})
                </div>
                <div className="text-slate-400">
                  {formatINR(b.payment.amountPaise, { showDecimals: true })} · {b.payment.provider} · {formatDateTime(b.confirmedAt)}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
