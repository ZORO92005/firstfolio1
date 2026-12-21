'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, Clock, XCircle, AlertTriangle, RefreshCw, ArrowRight } from 'lucide-react';
import { Spinner } from '@/components/loaders/Skeletons';
import { formatINR, formatDateTime } from '@/lib/utils';

interface PaymentStatusData {
  id: string;
  orderNumber: string;
  paymentType: string;
  provider: string;
  status: string;
  amountPaise: number;
  verifiedAt: string | null;
  invoiceNumber: string | null;
  bookingNumber: number | null;
  failureReason: string | null;
}

export function PaymentStatusClient() {
  const searchParams = useSearchParams();
  const paymentId = searchParams.get('paymentId');
  const [data, setData] = useState<PaymentStatusData | null>(null);
  const [loading, setLoading] = useState(Boolean(paymentId));
  const [error, setError] = useState<string | null>(null);

  const loadStatus = async () => {
    if (!paymentId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/payments/${encodeURIComponent(paymentId)}`, {
        cache: 'no-store',
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Could not retrieve verified payment status.');
        setData(null);
      } else {
        setData(json.payment);
      }
    } catch {
      setError('Network error while checking payment status.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paymentId]);

  if (!paymentId) {
    return (
      <div className="glass-panel mx-auto max-w-xl rounded-3xl p-8 text-center">
        <AlertTriangle className="mx-auto h-10 w-10 text-amber-300" />
        <h1 className="mt-4 font-display text-2xl font-bold text-white">No Payment Reference Provided</h1>
        <p className="mt-2 text-sm text-slate-400">
          View all your verified payments, pending balances, and downloadable invoices directly in
          your Customer Dashboard.
        </p>
        <Link
          href="/dashboard"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-violet-500"
        >
          Go to Dashboard <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="glass-panel mx-auto flex max-w-xl flex-col items-center rounded-3xl p-10">
        <Spinner className="h-8 w-8" />
        <p className="mt-4 font-mono text-xs uppercase tracking-[0.18em] text-slate-400">
          Verifying transaction with server…
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="glass-panel mx-auto max-w-xl rounded-3xl border-rose-500/30 p-8 text-center">
        <XCircle className="mx-auto h-10 w-10 text-rose-400" />
        <h1 className="mt-4 font-display text-2xl font-bold text-white">Unable to Verify Payment</h1>
        <p className="mt-2 text-sm text-slate-300">{error || 'Payment record not found.'}</p>
        <p className="mt-2 text-xs text-slate-500">
          Please sign in with the account linked to this order or retry checking status.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={loadStatus}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm text-white hover:bg-white/10"
          >
            <RefreshCw className="h-4 w-4" /> Retry
          </button>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm text-white hover:bg-violet-500"
          >
            Customer Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const isVerified = data.status === 'VERIFIED';
  const isFailed = data.status === 'FAILED';

  return (
    <div className="glass-panel mx-auto max-w-xl rounded-3xl p-8 text-center">
      {isVerified ? (
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
      ) : isFailed ? (
        <XCircle className="mx-auto h-12 w-12 text-rose-400" />
      ) : (
        <Clock className="mx-auto h-12 w-12 text-amber-300" />
      )}

      <p className="mt-4 font-mono text-xs uppercase tracking-[0.2em] text-violet-300">
        Server-Verified Status
      </p>
      <h1 className="mt-2 font-display text-3xl font-bold text-white">
        {isVerified
          ? 'Payment Verified'
          : isFailed
          ? 'Payment Failed'
          : data.status === 'REFUNDED'
          ? 'Payment Refunded'
          : 'Awaiting Verification'}
      </h1>

      <div className="mt-6 space-y-2.5 rounded-2xl border border-white/10 bg-[#070912] p-5 text-left text-sm">
        <div className="flex justify-between">
          <span className="text-slate-400">Order ID</span>
          <span className="font-mono text-white">{data.orderNumber}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Payment Type</span>
          <span className="text-slate-200">{data.paymentType}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Amount</span>
          <span className="font-semibold text-white">{formatINR(data.amountPaise, { showDecimals: true })}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Provider</span>
          <span className="text-slate-200">{data.provider}</span>
        </div>
        {data.bookingNumber && (
          <div className="flex justify-between">
            <span className="text-slate-400">Launch Slot Reserved</span>
            <span className="font-mono text-emerald-300">#{data.bookingNumber}</span>
          </div>
        )}
        {data.verifiedAt && (
          <div className="flex justify-between">
            <span className="text-slate-400">Verified At</span>
            <span className="text-slate-200">{formatDateTime(data.verifiedAt)}</span>
          </div>
        )}
        {data.invoiceNumber && (
          <div className="flex justify-between">
            <span className="text-slate-400">Invoice</span>
            <span className="font-mono text-violet-300">{data.invoiceNumber}</span>
          </div>
        )}
        {data.failureReason && (
          <p className="pt-2 text-xs text-rose-300">Reason: {data.failureReason}</p>
        )}
      </div>

      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-violet-500"
        >
          Open Dashboard <ArrowRight className="h-4 w-4" />
        </Link>
        {!isVerified && (
          <button
            type="button"
            onClick={loadStatus}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white hover:bg-white/10"
          >
            <RefreshCw className="h-4 w-4" /> Refresh Status
          </button>
        )}
      </div>
    </div>
  );
}
