'use client';

import { useEffect, useState, useCallback } from 'react';
import {
  Search,
  CheckCircle2,
  AlertCircle,
  Send,
  Upload,
  FileText,
  Eye,
  CreditCard,
} from 'lucide-react';
import { ALL_ORDER_STATUSES, ORDER_STATUS_META, formatDate, formatINR, cn } from '@/lib/utils';
import { TableSkeleton } from '@/components/loaders/Skeletons';
import { StudioButton } from '@/components/animations/MotionPrimitives';

interface AdminOrderRow {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  profession: string;
  portfolioType: string;
  isLaunchOffer: boolean;
  status: string;
  internalNotes: string | null;
  liveSiteUrl: string | null;
  sourceCodeUnlocked: boolean;
  sourceCodeFileId: string | null;
  deliveryNotes: string | null;
  assignedDeliveryDate: string | null;
  createdAt: string;
  package: { name: string } | null;
  campaignBooking: { bookingNumber: number } | null;
  quotations: Array<{ id: string; quotationNumber: string; status: string; totalPricePaise: number }>;
  payments: Array<{ id: string; paymentType: string; amountPaise: number; status: string; provider: string }>;
  _count: { messages: number; previews: number; files: number };
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<AdminOrderRow | null>(null);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  // Order Update fields
  const [editStatus, setEditStatus] = useState('');
  const [editNote, setEditNote] = useState('');
  const [editInternalNotes, setEditInternalNotes] = useState('');
  const [editLiveUrl, setEditLiveUrl] = useState('');
  const [editDeliveryDate, setEditDeliveryDate] = useState('');
  const [editUnlocked, setEditUnlocked] = useState(false);

  // Quick Quotation fields
  const [qtBase, setQtBase] = useState('1499');
  const [qtExtras, setQtExtras] = useState('0');
  const [qtDomain, setQtDomain] = useState('0');
  const [qtDiscount, setQtDiscount] = useState('0');
  const [qtDays, setQtDays] = useState('7');
  const [qtRevisions, setQtRevisions] = useState('2');
  const [qtNotes, setQtNotes] = useState('');

  // Quick Preview fields
  const [prevTitle, setPrevTitle] = useState('Initial Preview Build');
  const [prevUrl, setPrevUrl] = useState('');
  const [prevNotes, setPrevNotes] = useState('');

  // Quick Admin Message
  const [msgBody, setMsgBody] = useState('');

  // Quick Manual Payment
  const [mpType, setMpType] = useState<'ADVANCE' | 'FINAL' | 'FULL'>('ADVANCE');
  const [mpAmount, setMpAmount] = useState('149.5');
  const [mpRef, setMpRef] = useState('');

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const sp = new URLSearchParams();
      if (statusFilter !== 'ALL') sp.set('status', statusFilter);
      if (query.trim()) sp.set('q', query.trim());
      const res = await fetch(`/api/admin/orders?${sp.toString()}`, { cache: 'no-store' });
      const json = await res.json();
      if (res.ok) setOrders(json.orders || []);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, query]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const selectOrder = (o: AdminOrderRow) => {
    setSelected(o);
    setEditStatus(o.status);
    setEditNote('');
    setEditInternalNotes(o.internalNotes || '');
    setEditLiveUrl(o.liveSiteUrl || '');
    setEditDeliveryDate(o.assignedDeliveryDate ? o.assignedDeliveryDate.slice(0, 10) : '');
    setEditUnlocked(o.sourceCodeUnlocked);
    setQtBase(o.isLaunchOffer ? '299' : '1499');
    setQtRevisions(o.isLaunchOffer ? '1' : '2');
    setMpAmount(o.isLaunchOffer ? '149.5' : '749.5');
    setNotice(null);
  };

  const updateOrder = async () => {
    if (!selected) return;
    setBusy('update');
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/orders/${selected.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: editStatus,
          note: editNote,
          internalNotes: editInternalNotes,
          liveSiteUrl: editLiveUrl || null,
          assignedDeliveryDate: editDeliveryDate || null,
          sourceCodeUnlocked: editUnlocked,
        }),
      });
      const json = await res.json();
      if (!res.ok) setNotice({ type: 'err', text: json.error || 'Failed to update order.' });
      else {
        setNotice({ type: 'ok', text: 'Order updated and logged in activity history.' });
        await loadOrders();
        setSelected((s) => (s ? { ...s, ...json.order } : null));
      }
    } finally {
      setBusy(null);
    }
  };

  const sendQuotation = async () => {
    if (!selected) return;
    setBusy('quote');
    setNotice(null);
    try {
      const res = await fetch('/api/admin/quotations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: selected.id,
          isLaunchOffer: selected.isLaunchOffer,
          basePriceRupees: Number(qtBase) || 0,
          extrasTotalRupees: Number(qtExtras) || 0,
          domainHostingRupees: Number(qtDomain) || 0,
          discountRupees: Number(qtDiscount) || 0,
          estimatedDeliveryDays: Number(qtDays) || 7,
          revisionLimit: Number(qtRevisions) || 2,
          notes: qtNotes,
          sendImmediately: true,
        }),
      });
      const json = await res.json();
      if (!res.ok) setNotice({ type: 'err', text: json.error || 'Failed to send quotation.' });
      else {
        setNotice({ type: 'ok', text: `Quotation ${json.quotation.quotationNumber} sent to customer.` });
        setQtNotes('');
        await loadOrders();
      }
    } finally {
      setBusy(null);
    }
  };

  const publishPreview = async () => {
    if (!selected || !prevUrl.trim()) return;
    setBusy('preview');
    setNotice(null);
    try {
      const res = await fetch('/api/admin/previews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: selected.id, title: prevTitle, previewUrl: prevUrl, notes: prevNotes }),
      });
      const json = await res.json();
      if (!res.ok) setNotice({ type: 'err', text: json.error || 'Failed to publish preview.' });
      else {
        setNotice({ type: 'ok', text: `Preview v${json.preview.version} published.` });
        setPrevUrl('');
        await loadOrders();
      }
    } finally {
      setBusy(null);
    }
  };

  const uploadSourceZip = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selected) return;
    setBusy('zip');
    setNotice(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('category', 'SOURCE_CODE');
      fd.append('orderId', selected.id);
      const up = await fetch('/api/uploads', { method: 'POST', body: fd });
      const upJson = await up.json();
      if (!up.ok) {
        setNotice({ type: 'err', text: upJson.error || 'ZIP upload failed.' });
        return;
      }
      await fetch(`/api/admin/orders/${selected.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: selected.status,
          sourceCodeFileId: upJson.file.id,
          note: `Source code archive uploaded (${upJson.file.originalName}).`,
        }),
      });
      setNotice({ type: 'ok', text: 'Source code ZIP uploaded securely to private storage.' });
      await loadOrders();
    } finally {
      setBusy(null);
      e.target.value = '';
    }
  };

  const recordManualPay = async () => {
    if (!selected || !mpRef.trim()) return;
    setBusy('mp');
    setNotice(null);
    try {
      const res = await fetch('/api/admin/payments/manual', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: selected.id,
          paymentType: mpType,
          amountRupees: Number(mpAmount),
          manualReference: mpRef,
        }),
      });
      const json = await res.json();
      if (!res.ok) setNotice({ type: 'err', text: json.error || 'Could not record payment.' });
      else {
        setNotice({
          type: 'ok',
          text: `Manual payment verified!${json.bookingNumber ? ` Launch slot #${json.bookingNumber} confirmed.` : ''}`,
        });
        setMpRef('');
        await loadOrders();
      }
    } finally {
      setBusy(null);
    }
  };

  const sendMsg = async () => {
    if (!selected || !msgBody.trim()) return;
    setBusy('msg');
    try {
      const res = await fetch(`/api/orders/${selected.id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body: msgBody }),
      });
      if (res.ok) {
        setMsgBody('');
        setNotice({ type: 'ok', text: 'Message sent to customer.' });
      }
    } finally {
      setBusy(null);
    }
  };

  const inputCls = 'w-full rounded-xl border border-white/10 bg-[#070912] px-3 py-2 text-xs text-white focus:border-violet-400/60 focus:outline-none';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-white">Order Management</h1>
        <p className="mt-1 text-xs text-slate-400">
          Search orders, transition statuses, send quotations, publish previews, verify manual payments, and upload source code archives.
        </p>
      </div>

      {/* Filters */}
      <div className="glass-panel flex flex-wrap items-center gap-3 rounded-2xl p-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search order ID, name, email, profession..."
            className="w-full rounded-xl border border-white/10 bg-[#070912] py-2 pl-9 pr-3 text-xs text-white focus:border-violet-400/60 focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-white/10 bg-[#070912] px-3 py-2 text-xs text-white focus:outline-none"
        >
          <option value="ALL">All Statuses</option>
          {ALL_ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>{ORDER_STATUS_META[s].label}</option>
          ))}
        </select>
      </div>

      {notice && (
        <div className={cn('flex items-center gap-2 rounded-xl border p-3 text-xs', notice.type === 'ok' ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200' : 'border-rose-500/35 bg-rose-500/10 text-rose-200')}>
          {notice.type === 'ok' ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          <span>{notice.text}</span>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-12">
        <div className="glass-panel overflow-hidden rounded-2xl xl:col-span-6">
          {loading ? (
            <div className="p-5"><TableSkeleton rows={6} /></div>
          ) : orders.length === 0 ? (
            <p className="p-10 text-center text-xs text-slate-400">No orders match the current filter.</p>
          ) : (
            <div className="divide-y divide-white/[0.06]">
              {orders.map((o) => {
                const m = ORDER_STATUS_META[o.status as keyof typeof ORDER_STATUS_META];
                const isSel = selected?.id === o.id;
                return (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => selectOrder(o)}
                    className={cn(
                      'flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition hover:bg-white/[0.03]',
                      isSel && 'bg-violet-500/12'
                    )}
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-bold text-white">
                        {o.orderNumber} {o.isLaunchOffer ? '· ₹299 Offer' : ''}
                      </p>
                      <p className="truncate text-xs text-slate-300">{o.customerName} ({o.customerEmail})</p>
                      <p className="mt-0.5 text-[11px] text-slate-500">{o.profession} · {formatDate(o.createdAt)}</p>
                    </div>
                    <span className={`shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[10px] ${m?.badgeClass || ''}`}>
                      {m?.label || o.status}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Selected Order Workbench */}
        <div className="space-y-4 xl:col-span-6">
          {!selected ? (
            <div className="glass-panel rounded-2xl p-10 text-center text-xs text-slate-400">
              Select an order from the list to manage status, quotations, previews, payments, messages, and delivery.
            </div>
          ) : (
            <>
              <div className="glass-panel rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div>
                    <h2 className="font-mono text-base font-bold text-white">{selected.orderNumber}</h2>
                    <p className="text-xs text-slate-400">{selected.customerName} · {selected.customerPhone}</p>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-violet-400/35 bg-violet-500/15 px-3 py-1.5 text-[11px] font-medium text-violet-200 hover:bg-violet-500/25">
                    <Upload className="h-3.5 w-3.5" /> Upload Source ZIP
                    <input type="file" accept=".zip" className="sr-only" onChange={uploadSourceZip} />
                  </label>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="space-y-1">
                    <span className="text-[11px] text-slate-400">Order Status</span>
                    <select className={inputCls} value={editStatus} onChange={(e) => setEditStatus(e.target.value)}>
                      {ALL_ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>{ORDER_STATUS_META[s].label}</option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="text-[11px] text-slate-400">Assigned Delivery Date</span>
                    <input type="date" className={inputCls} value={editDeliveryDate} onChange={(e) => setEditDeliveryDate(e.target.value)} />
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="text-[11px] text-slate-400">Live Website URL</span>
                  <input className={inputCls} value={editLiveUrl} onChange={(e) => setEditLiveUrl(e.target.value)} placeholder="https://..." />
                </label>
                <label className="block space-y-1">
                  <span className="text-[11px] text-slate-400">Internal Admin Notes (hidden from customer)</span>
                  <textarea rows={2} className={inputCls} value={editInternalNotes} onChange={(e) => setEditInternalNotes(e.target.value)} />
                </label>
                <label className="block space-y-1">
                  <span className="text-[11px] text-slate-400">Customer-Visible Update Note</span>
                  <input className={inputCls} value={editNote} onChange={(e) => setEditNote(e.target.value)} placeholder="Optional status update note..." />
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-300">
                  <input type="checkbox" checked={editUnlocked} onChange={(e) => setEditUnlocked(e.target.checked)} />
                  Admin override: Unlock final source code ZIP download
                </label>

                <StudioButton size="sm" variant="primary" loading={busy === 'update'} onClick={updateOrder}>
                  Save Order Update
                </StudioButton>
              </div>

              {/* Quotation Builder */}
              <div className="glass-panel rounded-2xl p-5 space-y-3">
                <h3 className="flex items-center gap-2 font-display text-sm font-bold text-white">
                  <FileText className="h-4 w-4 text-violet-300" /> Issue New Quotation
                </h3>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <label className="space-y-1"><span className="text-[10px] text-slate-400">Base (₹)</span><input type="number" className={inputCls} value={qtBase} onChange={(e) => setQtBase(e.target.value)} /></label>
                  <label className="space-y-1"><span className="text-[10px] text-slate-400">Extras (₹)</span><input type="number" className={inputCls} value={qtExtras} onChange={(e) => setQtExtras(e.target.value)} /></label>
                  <label className="space-y-1"><span className="text-[10px] text-slate-400">Domain/Host (₹)</span><input type="number" className={inputCls} value={qtDomain} onChange={(e) => setQtDomain(e.target.value)} /></label>
                  <label className="space-y-1"><span className="text-[10px] text-slate-400">Discount (₹)</span><input type="number" className={inputCls} value={qtDiscount} onChange={(e) => setQtDiscount(e.target.value)} /></label>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <label className="space-y-1"><span className="text-[10px] text-slate-400">Est. Days</span><input type="number" className={inputCls} value={qtDays} onChange={(e) => setQtDays(e.target.value)} /></label>
                  <label className="space-y-1"><span className="text-[10px] text-slate-400">Revisions</span><input type="number" className={inputCls} value={qtRevisions} onChange={(e) => setQtRevisions(e.target.value)} /></label>
                </div>
                <input className={inputCls} value={qtNotes} onChange={(e) => setQtNotes(e.target.value)} placeholder="Notes / inclusions summary..." />
                <StudioButton size="sm" variant="secondary" loading={busy === 'quote'} onClick={sendQuotation}>
                  Send Quotation ({formatINR(Math.max(0, (Number(qtBase) + Number(qtExtras) + Number(qtDomain) - Number(qtDiscount)) * 100), { showDecimals: false })})
                </StudioButton>
              </div>

              {/* Publish Preview & Manual Payment */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="glass-panel rounded-2xl p-5 space-y-3">
                  <h3 className="flex items-center gap-2 font-display text-sm font-bold text-white">
                    <Eye className="h-4 w-4 text-sky-300" /> Publish Preview
                  </h3>
                  <input className={inputCls} value={prevTitle} onChange={(e) => setPrevTitle(e.target.value)} placeholder="Preview title" />
                  <input className={inputCls} value={prevUrl} onChange={(e) => setPrevUrl(e.target.value)} placeholder="https://preview..." />
                  <input className={inputCls} value={prevNotes} onChange={(e) => setPrevNotes(e.target.value)} placeholder="Notes..." />
                  <StudioButton size="sm" variant="secondary" loading={busy === 'preview'} onClick={publishPreview}>
                    Publish Link
                  </StudioButton>
                </div>

                <div className="glass-panel rounded-2xl p-5 space-y-3">
                  <h3 className="flex items-center gap-2 font-display text-sm font-bold text-white">
                    <CreditCard className="h-4 w-4 text-emerald-300" /> Verify Manual Payment
                  </h3>
                  <select className={inputCls} value={mpType} onChange={(e) => setMpType(e.target.value as typeof mpType)}>
                    <option value="ADVANCE">Advance</option>
                    <option value="FINAL">Final</option>
                    <option value="FULL">Full</option>
                  </select>
                  <input type="number" step="0.01" className={inputCls} value={mpAmount} onChange={(e) => setMpAmount(e.target.value)} placeholder="Amount in INR" />
                  <input className={inputCls} value={mpRef} onChange={(e) => setMpRef(e.target.value)} placeholder="UTR / Txn Reference *" />
                  <StudioButton size="sm" variant="secondary" loading={busy === 'mp'} onClick={recordManualPay}>
                    Record Verified Payment
                  </StudioButton>
                </div>
              </div>

              {/* Message Customer */}
              <div className="glass-panel flex gap-2 rounded-2xl p-4">
                <input className={inputCls} value={msgBody} onChange={(e) => setMsgBody(e.target.value)} placeholder="Send direct message to customer dashboard..." />
                <StudioButton size="sm" variant="primary" loading={busy === 'msg'} onClick={sendMsg}>
                  <Send className="h-3.5 w-3.5" />
                </StudioButton>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
