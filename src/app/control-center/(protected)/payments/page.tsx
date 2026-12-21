'use client';

import { useEffect, useState } from 'react';
import { FileText, RotateCcw } from 'lucide-react';
import { TableSkeleton } from '@/components/loaders/Skeletons';
import { ConfirmDialog } from '@/components/ui/Primitives';
import { formatDateTime, formatINR } from '@/lib/utils';

interface PaymentRow {
  id: string;
  paymentType: string;
  provider: string;
  status: string;
  amountPaise: number;
  razorpayPaymentId: string | null;
  manualReference: string | null;
  verifiedAt: string | null;
  createdAt: string;
  order: { id: string; orderNumber: string; customerName: string; customerEmail: string };
  invoice: { id: string; invoiceNumber: string } | null;
  campaignBooking: { bookingNumber: number } | null;
}

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [refundTarget, setRefundTarget] = useState<PaymentRow | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/payments', { cache: 'no-store' });
      const json = await res.json();
      if (res.ok) setPayments(json.payments || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const markRefunded = async (p: PaymentRow) => {
    await fetch(`/api/admin/payments/${p.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'REFUNDED', reason: 'Marked refunded by studio admin.' }),
    });
    setRefundTarget(null);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-white">Payments &amp; Invoices</h1>
        <p className="mt-1 text-xs text-slate-400">
          Verified Razorpay &amp; manual transactions. To record a new manual verified payment, open the specific order under Orders.
        </p>
      </div>

      <div className="glass-panel overflow-x-auto rounded-2xl p-5">
        {loading ? (
          <TableSkeleton rows={6} />
        ) : payments.length === 0 ? (
          <p className="py-10 text-center text-xs text-slate-400">No transactions recorded yet.</p>
        ) : (
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead className="border-b border-white/10 font-mono text-[10px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="pb-3">Order</th>
                <th className="pb-3">Customer</th>
                <th className="pb-3">Type / Provider</th>
                <th className="pb-3">Amount</th>
                <th className="pb-3">Ref</th>
                <th className="pb-3">Status</th>
                <th className="pb-3">Date</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {payments.map((p) => (
                <tr key={p.id}>
                  <td className="py-3.5 font-mono text-white">
                    {p.order.orderNumber}
                    {p.campaignBooking && <span className="ml-1.5 text-[10px] text-violet-300">#{p.campaignBooking.bookingNumber}</span>}
                  </td>
                  <td className="py-3.5">
                    <p className="text-white">{p.order.customerName}</p>
                    <p className="text-slate-400">{p.order.customerEmail}</p>
                  </td>
                  <td className="py-3.5 text-slate-300">{p.paymentType} · {p.provider}</td>
                  <td className="py-3.5 font-mono font-semibold text-white">
                    {formatINR(p.amountPaise, { showDecimals: true })}
                  </td>
                  <td className="py-3.5 font-mono text-[11px] text-slate-400">
                    {p.razorpayPaymentId || p.manualReference || '—'}
                  </td>
                  <td className="py-3.5">
                    <span className={`rounded-full border px-2 py-0.5 font-mono text-[10px] ${p.status === 'VERIFIED' ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300' : p.status === 'REFUNDED' ? 'border-amber-400/30 bg-amber-500/15 text-amber-300' : p.status === 'FAILED' ? 'border-rose-400/30 bg-rose-500/15 text-rose-300' : 'border-white/15 bg-white/5 text-slate-300'}`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="py-3.5 text-slate-400">{formatDateTime(p.verifiedAt || p.createdAt)}</td>
                  <td className="py-3.5 text-right space-x-2 whitespace-nowrap">
                    {p.invoice && (
                      <a href={`/api/invoices/${p.invoice.id}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-violet-300 hover:text-white">
                        <FileText className="h-3.5 w-3.5" /> Invoice
                      </a>
                    )}
                    {p.status === 'VERIFIED' && (
                      <button type="button" onClick={() => setRefundTarget(p)} className="inline-flex items-center gap-1 rounded-lg border border-amber-400/25 bg-amber-500/10 px-2.5 py-1 text-amber-200 hover:bg-amber-500/20">
                        <RotateCcw className="h-3 w-3" /> Refund
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(refundTarget)}
        title="Mark Payment as Refunded?"
        description={`This updates transaction status for ${refundTarget?.order.orderNumber} to REFUNDED in your ledger. Execute actual gateway refunds in Razorpay separately.`}
        confirmLabel="Mark Refunded"
        onCancel={() => setRefundTarget(null)}
        onConfirm={() => refundTarget && markRefunded(refundTarget)}
      />
    </div>
  );
}
