'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Download,
  Lock,
  MessageSquare,
  Send,
  FileText,
  CreditCard,
  AlertCircle,
  Eye,
} from 'lucide-react';
import { StudioButton } from '@/components/animations/MotionPrimitives';
import {
  ORDER_STATUS_META,
  ORDER_STATUS_SEQUENCE,
  formatDate,
  formatDateTime,
  formatINR,
  cn,
} from '@/lib/utils';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

function loadRazorpaySdk(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export interface OrderDetailPayload {
  id: string;
  orderNumber: string;
  status: string;
  portfolioType: string;
  isLaunchOffer: boolean;
  assignedDeliveryDate: string | null;
  liveSiteUrl: string | null;
  sourceCodeFileId: string | null;
  sourceCodeUnlocked: boolean;
  deliveryNotes: string | null;
  createdAt: string;
  package: { name: string } | null;
  campaignBooking: { bookingNumber: number; confirmedAt: string } | null;
  quotations: Array<{
    id: string;
    quotationNumber: string;
    version: number;
    status: string;
    basePricePaise: number;
    extrasTotalPaise: number;
    domainHostingPaise: number;
    discountPaise: number;
    totalPricePaise: number;
    advanceAmountPaise: number;
    finalAmountPaise: number;
    estimatedDeliveryDays: number;
    revisionLimit: number;
    terms: string | null;
    notes: string | null;
    expiresAt: string | null;
  }>;
  payments: Array<{
    id: string;
    paymentType: string;
    provider: string;
    status: string;
    amountPaise: number;
    verifiedAt: string | null;
    invoice: { id: string; invoiceNumber: string } | null;
  }>;
  previews: Array<{
    id: string;
    version: number;
    title: string;
    previewUrl: string;
    notes: string | null;
    status: string;
    customerFeedback: string | null;
    createdAt: string;
  }>;
  messages: Array<{
    id: string;
    senderRole: string;
    senderName: string;
    body: string;
    createdAt: string;
  }>;
  activities: Array<{
    id: string;
    action: string;
    note: string | null;
    createdAt: string;
  }>;
  files: Array<{
    id: string;
    originalName: string;
    category: string;
    sizeBytes: number;
  }>;
}

export function OrderDetailClient({
  order,
  razorpayEnabled,
}: {
  order: OrderDetailPayload;
  razorpayEnabled: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [quoteFeedback, setQuoteFeedback] = useState('');
  const [previewFeedback, setPreviewFeedback] = useState('');
  const [messageBody, setMessageBody] = useState('');

  const meta =
    ORDER_STATUS_META[order.status as keyof typeof ORDER_STATUS_META] ||
    ORDER_STATUS_META.NEW_REQUEST;
  const activeQuote = order.quotations[0];
  const acceptedQuote = order.quotations.find((q) => q.status === 'ACCEPTED');

  const verifiedAdvance = order.payments.some(
    (p) => p.status === 'VERIFIED' && (p.paymentType === 'ADVANCE' || p.paymentType === 'FULL')
  );
  const verifiedFinal = order.payments.some(
    (p) => p.status === 'VERIFIED' && (p.paymentType === 'FINAL' || p.paymentType === 'FULL')
  );

  const respondToQuote = async (quoteId: string, action: 'ACCEPT' | 'REQUEST_CHANGES' | 'REJECT') => {
    setBusy(`quote-${action}`);
    setNotice(null);
    try {
      const res = await fetch(`/api/quotations/${quoteId}/respond`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, feedback: quoteFeedback }),
      });
      const json = await res.json();
      if (!res.ok) setNotice({ type: 'err', text: json.error || 'Could not update quotation.' });
      else {
        setNotice({ type: 'ok', text: `Quotation ${action.toLowerCase().replace('_', ' ')} recorded.` });
        setQuoteFeedback('');
        router.refresh();
      }
    } finally {
      setBusy(null);
    }
  };

  const initiatePayment = async (paymentType: 'ADVANCE' | 'FINAL') => {
    setBusy(`pay-${paymentType}`);
    setNotice(null);
    try {
      const res = await fetch('/api/payments/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: order.id, paymentType }),
      });
      const json = await res.json();
      if (!res.ok) {
        setNotice({ type: 'err', text: json.error || 'Unable to start checkout.' });
        return;
      }

      const sdkLoaded = await loadRazorpaySdk();
      if (!sdkLoaded || !window.Razorpay) {
        setNotice({ type: 'err', text: 'Razorpay checkout script could not be loaded.' });
        return;
      }

      const rzp = new window.Razorpay({
        key: json.keyId,
        amount: json.amountPaise,
        currency: json.currency,
        name: 'FirstFolio Studio',
        description: `${order.orderNumber} — ${paymentType} Payment`,
        order_id: json.razorpayOrderId,
        prefill: json.customer,
        theme: { color: '#7c3aed' },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch('/api/payments/razorpay/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ paymentId: json.paymentId, ...response }),
          });
          const vJson = await verifyRes.json();
          if (verifyRes.ok && vJson.verified) {
            router.push(`/payment-status?paymentId=${encodeURIComponent(json.paymentId)}`);
          } else {
            setNotice({ type: 'err', text: vJson.error || 'Payment verification failed.' });
          }
        },
      });
      rzp.open();
    } catch {
      setNotice({ type: 'err', text: 'Payment request failed. Please try again.' });
    } finally {
      setBusy(null);
    }
  };

  const respondPreview = async (previewId: string, action: 'APPROVE' | 'REQUEST_REVISION') => {
    setBusy(`prev-${action}`);
    setNotice(null);
    try {
      const res = await fetch(`/api/previews/${previewId}/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, feedback: previewFeedback }),
      });
      const json = await res.json();
      if (!res.ok) setNotice({ type: 'err', text: json.error || 'Could not save preview feedback.' });
      else {
        setNotice({ type: 'ok', text: action === 'APPROVE' ? 'Preview approved!' : 'Revision request sent to studio.' });
        setPreviewFeedback('');
        router.refresh();
      }
    } finally {
      setBusy(null);
    }
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageBody.trim()) return;
    setBusy('msg');
    setNotice(null);
    try {
      const res = await fetch(`/api/orders/${order.id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body: messageBody }),
      });
      const json = await res.json();
      if (!res.ok) setNotice({ type: 'err', text: json.error || 'Unable to send message.' });
      else {
        setMessageBody('');
        router.refresh();
      }
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Dashboard
        </Link>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-mono text-2xl font-bold text-white sm:text-3xl">{order.orderNumber}</h1>
            <p className="mt-1 text-sm text-slate-400">
              {order.package?.name || order.portfolioType}
              {order.isLaunchOffer ? ' · ₹299 Launch Offer' : ''}
              {order.campaignBooking ? ` · Slot #${order.campaignBooking.bookingNumber}` : ''}
            </p>
          </div>
          <span className={`rounded-full border px-4 py-1.5 font-mono text-xs uppercase tracking-wider ${meta.badgeClass}`}>
            {meta.label}
          </span>
        </div>
      </div>

      {notice && (
        <div
          className={cn(
            'flex items-start gap-2.5 rounded-xl border p-4 text-sm',
            notice.type === 'ok'
              ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'
              : 'border-rose-500/35 bg-rose-500/10 text-rose-200'
          )}
        >
          {notice.type === 'ok' ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />}
          <span>{notice.text}</span>
        </div>
      )}

      {/* Progress Track */}
      <div className="glass-panel rounded-2xl p-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-400">Project Progress</p>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
          {ORDER_STATUS_SEQUENCE.slice(0, 6).map((s) => {
            const m = ORDER_STATUS_META[s];
            const active = meta.stepIndex >= m.stepIndex && meta.stepIndex >= 0;
            return (
              <div
                key={s}
                className={cn(
                  'rounded-xl border px-3 py-2 text-center text-[11px]',
                  active
                    ? 'border-violet-400/45 bg-violet-500/18 text-white'
                    : 'border-white/10 bg-white/[0.02] text-slate-500'
                )}
              >
                {m.label}
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-xs text-slate-400">{meta.description}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Main Column */}
        <div className="space-y-6 lg:col-span-7">
          {/* Active Quotation */}
          {activeQuote && (
            <div className="glass-panel rounded-3xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                <h2 className="font-display text-xl font-bold text-white">
                  Quotation {activeQuote.quotationNumber}
                </h2>
                <span className="font-mono text-xs text-violet-300">v{activeQuote.version} · {activeQuote.status}</span>
              </div>
              <div className="grid gap-2 text-sm">
                <div className="flex justify-between"><span className="text-slate-400">Base Price</span><span>{formatINR(activeQuote.basePricePaise, { showDecimals: true })}</span></div>
                {activeQuote.extrasTotalPaise > 0 && <div className="flex justify-between"><span className="text-slate-400">Extra Features</span><span>{formatINR(activeQuote.extrasTotalPaise, { showDecimals: true })}</span></div>}
                {activeQuote.domainHostingPaise > 0 && <div className="flex justify-between"><span className="text-slate-400">Domain / Hosting</span><span>{formatINR(activeQuote.domainHostingPaise, { showDecimals: true })}</span></div>}
                {activeQuote.discountPaise > 0 && <div className="flex justify-between text-emerald-300"><span>Discount</span><span>-{formatINR(activeQuote.discountPaise, { showDecimals: true })}</span></div>}
                <div className="flex justify-between border-t border-white/10 pt-2 text-base font-bold text-white">
                  <span>Total</span><span>{formatINR(activeQuote.totalPricePaise, { showDecimals: true })}</span>
                </div>
                <div className="flex justify-between text-xs text-violet-300">
                  <span>50% Advance</span><span>{formatINR(activeQuote.advanceAmountPaise, { showDecimals: true })}</span>
                </div>
                <div className="flex justify-between text-xs text-slate-300">
                  <span>50% Final Payment</span><span>{formatINR(activeQuote.finalAmountPaise, { showDecimals: true })}</span>
                </div>
              </div>
              <p className="text-xs text-slate-400">
                Est. delivery: {activeQuote.estimatedDeliveryDays} days · Included revisions: {activeQuote.revisionLimit}
                {activeQuote.expiresAt ? ` · Expires ${formatDate(activeQuote.expiresAt)}` : ''}
              </p>
              {activeQuote.notes && <p className="text-xs text-slate-300">{activeQuote.notes}</p>}

              {activeQuote.status === 'SENT' && (
                <div className="space-y-3 border-t border-white/10 pt-4">
                  <textarea
                    rows={2}
                    value={quoteFeedback}
                    onChange={(e) => setQuoteFeedback(e.target.value)}
                    placeholder="Optional note or requested changes..."
                    className="w-full rounded-xl border border-white/10 bg-[#070912] px-3 py-2 text-xs text-white focus:border-violet-400/60 focus:outline-none"
                  />
                  <div className="flex flex-wrap gap-2">
                    <StudioButton size="sm" variant="primary" loading={busy === 'quote-ACCEPT'} onClick={() => respondToQuote(activeQuote.id, 'ACCEPT')}>
                      <CheckCircle2 className="h-3.5 w-3.5" /> Accept Quotation
                    </StudioButton>
                    <StudioButton size="sm" variant="secondary" loading={busy === 'quote-REQUEST_CHANGES'} onClick={() => respondToQuote(activeQuote.id, 'REQUEST_CHANGES')}>
                      Request Changes
                    </StudioButton>
                    <StudioButton size="sm" variant="danger" loading={busy === 'quote-REJECT'} onClick={() => respondToQuote(activeQuote.id, 'REJECT')}>
                      <XCircle className="h-3.5 w-3.5" /> Reject
                    </StudioButton>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Payments CTA */}
          {acceptedQuote && (!verifiedAdvance || !verifiedFinal) && (
            <div className="glass-panel rounded-3xl border-violet-400/30 p-6">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
                <CreditCard className="h-5 w-5 text-violet-400" />
                Payment Action Required
              </h2>
              <p className="mt-2 text-xs text-slate-300">
                {!verifiedAdvance
                  ? `Complete your advance payment of ${formatINR(acceptedQuote.advanceAmountPaise, { showDecimals: true })} so development can begin.`
                  : `Complete your final payment of ${formatINR(acceptedQuote.finalAmountPaise, { showDecimals: true })} to unlock your source code ZIP and final handover.`}
              </p>
              {razorpayEnabled ? (
                <div className="mt-4">
                  <StudioButton
                    variant="primary"
                    size="md"
                    loading={busy === `pay-${!verifiedAdvance ? 'ADVANCE' : 'FINAL'}`}
                    onClick={() => initiatePayment(!verifiedAdvance ? 'ADVANCE' : 'FINAL')}
                  >
                    Pay {!verifiedAdvance ? 'Advance' : 'Final Balance'} ({formatINR(!verifiedAdvance ? acceptedQuote.advanceAmountPaise : acceptedQuote.finalAmountPaise, { showDecimals: true })})
                  </StudioButton>
                </div>
              ) : (
                <p className="mt-4 rounded-xl border border-amber-400/25 bg-amber-500/10 p-3 text-xs text-amber-200">
                  Online checkout (Razorpay) is not configured yet on this server. Contact FirstFolio
                  support to complete a studio-verified manual transfer — once verified, your order
                  updates here automatically.
                </p>
              )}
            </div>
          )}

          {/* Previews */}
          <div className="glass-panel rounded-3xl p-6 space-y-4">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
              <Eye className="h-5 w-5 text-sky-400" />
              Website Previews
            </h2>
            {order.previews.length === 0 ? (
              <p className="text-xs text-slate-400">Your preview link will appear here once ready for review.</p>
            ) : (
              order.previews.map((prev) => (
                <div key={prev.id} className="rounded-2xl border border-white/10 bg-[#070912] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-white">v{prev.version}: {prev.title}</p>
                    <span className="font-mono text-[10px] uppercase text-sky-300">{prev.status}</span>
                  </div>
                  {prev.notes && <p className="text-xs text-slate-400">{prev.notes}</p>}
                  <a
                    href={prev.previewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-violet-300 underline underline-offset-4 hover:text-white"
                  >
                    Open Live Preview <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  {prev.status === 'ACTIVE' && (
                    <div className="space-y-2 border-t border-white/10 pt-3">
                      <textarea
                        rows={2}
                        value={previewFeedback}
                        onChange={(e) => setPreviewFeedback(e.target.value)}
                        placeholder="Share approval note or describe revisions..."
                        className="w-full rounded-xl border border-white/10 bg-[#0b0d1b] px-3 py-2 text-xs text-white focus:border-violet-400/60 focus:outline-none"
                      />
                      <div className="flex flex-wrap gap-2">
                        <StudioButton size="sm" variant="primary" loading={busy === 'prev-APPROVE'} onClick={() => respondPreview(prev.id, 'APPROVE')}>
                          Approve Preview
                        </StudioButton>
                        <StudioButton size="sm" variant="secondary" loading={busy === 'prev-REQUEST_REVISION'} onClick={() => respondPreview(prev.id, 'REQUEST_REVISION')}>
                          Request Revision
                        </StudioButton>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Final Delivery */}
          <div className="glass-panel rounded-3xl p-6 space-y-3">
            <h2 className="font-display text-lg font-bold text-white">Final Delivery</h2>
            {order.liveSiteUrl ? (
              <a
                href={order.liveSiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-4 text-sm font-medium text-emerald-200 hover:bg-emerald-500/15"
              >
                <span>Live Website: {order.liveSiteUrl}</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            ) : (
              <p className="text-xs text-slate-400">Live website link will be published here at completion.</p>
            )}
            {order.sourceCodeFileId ? (
              order.sourceCodeUnlocked ? (
                <a
                  href={`/api/files/${order.sourceCodeFileId}`}
                  className="flex items-center justify-between rounded-xl border border-violet-400/35 bg-violet-500/15 p-4 text-sm font-medium text-white hover:bg-violet-500/25"
                >
                  <span>Download Source Code Archive (ZIP)</span>
                  <Download className="h-4 w-4" />
                </a>
              ) : (
                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-xs text-slate-400">
                  <Lock className="h-4 w-4 text-amber-300" />
                  <span>Source code ZIP unlocks once full payment is verified (or authorized by studio admin).</span>
                </div>
              )
            ) : null}
            {order.deliveryNotes && <p className="text-xs text-slate-300">{order.deliveryNotes}</p>}
          </div>
        </div>

        {/* Right Sidebar: Messages & Activity */}
        <div className="space-y-6 lg:col-span-5">
          <div className="glass-panel flex flex-col rounded-3xl p-6">
            <h2 className="flex items-center gap-2 border-b border-white/10 pb-3 font-display text-lg font-bold text-white">
              <MessageSquare className="h-5 w-5 text-violet-400" />
              Messages
            </h2>
            <div className="mt-4 max-h-80 space-y-3 overflow-y-auto pr-1">
              {order.messages.length === 0 ? (
                <p className="text-xs text-slate-400">Send a message to the FirstFolio team anytime.</p>
              ) : (
                order.messages.map((m) => (
                  <div
                    key={m.id}
                    className={cn(
                      'rounded-2xl border p-3 text-xs',
                      m.senderRole === 'ADMIN'
                        ? 'border-violet-400/30 bg-violet-500/12 text-slate-100'
                        : 'border-white/10 bg-white/[0.04] text-slate-200'
                    )}
                  >
                    <p className="font-semibold text-white">{m.senderName}</p>
                    <p className="mt-1 whitespace-pre-wrap">{m.body}</p>
                    <p className="mt-1 font-mono text-[10px] text-slate-500">{formatDateTime(m.createdAt)}</p>
                  </div>
                ))
              )}
            </div>
            <form onSubmit={sendMessage} className="mt-4 flex gap-2">
              <input
                value={messageBody}
                onChange={(e) => setMessageBody(e.target.value)}
                placeholder="Write a message..."
                className="flex-1 rounded-xl border border-white/10 bg-[#070912] px-3 py-2 text-xs text-white focus:border-violet-400/60 focus:outline-none"
              />
              <StudioButton type="submit" variant="primary" size="sm" loading={busy === 'msg'}>
                <Send className="h-3.5 w-3.5" />
              </StudioButton>
            </form>
          </div>

          <div className="glass-panel rounded-3xl p-6">
            <h2 className="border-b border-white/10 pb-3 font-display text-lg font-bold text-white">
              Payments &amp; Invoices
            </h2>
            {order.payments.length === 0 ? (
              <p className="mt-3 text-xs text-slate-400">No transactions yet.</p>
            ) : (
              <ul className="mt-3 space-y-2 text-xs">
                {order.payments.map((p) => (
                  <li key={p.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-[#070912] p-3">
                    <div>
                      <p className="font-semibold text-white">{p.paymentType} · {formatINR(p.amountPaise, { showDecimals: true })}</p>
                      <p className="text-slate-400">{p.status} · {p.provider}</p>
                    </div>
                    {p.invoice && (
                      <a
                        href={`/api/invoices/${p.invoice.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-white/5 px-2.5 py-1 text-violet-300 hover:text-white"
                      >
                        <FileText className="h-3.5 w-3.5" /> PDF
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="glass-panel rounded-3xl p-6">
            <h2 className="border-b border-white/10 pb-3 font-display text-lg font-bold text-white">
              Activity Log
            </h2>
            <ul className="mt-3 space-y-3 text-xs">
              {order.activities.slice(0, 12).map((a) => (
                <li key={a.id} className="border-l border-violet-500/40 pl-3">
                  <p className="font-medium text-white">{a.action.replace(/_/g, ' ')}</p>
                  {a.note && <p className="text-slate-400">{a.note}</p>}
                  <p className="font-mono text-[10px] text-slate-500">{formatDateTime(a.createdAt)}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
