'use client';

import { useEffect, useState, useCallback } from 'react';
import { Search, UserCheck, UserX } from 'lucide-react';
import { TableSkeleton } from '@/components/loaders/Skeletons';
import { formatDate } from '@/lib/utils';
import { ConfirmDialog } from '@/components/ui/Primitives';

interface CustomerRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  status: 'ACTIVE' | 'SUSPENDED';
  createdAt: string;
  lastLoginAt: string | null;
  _count: { orders: number; payments: number };
}

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [confirmTarget, setConfirmTarget] = useState<CustomerRow | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/customers${q ? `?q=${encodeURIComponent(q)}` : ''}`, { cache: 'no-store' });
      const json = await res.json();
      if (res.ok) setCustomers(json.customers || []);
    } finally {
      setLoading(false);
    }
  }, [q]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleStatus = async (c: CustomerRow) => {
    const next = c.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    const res = await fetch(`/api/admin/customers/${c.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: next }),
    });
    if (res.ok) {
      setConfirmTarget(null);
      load();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-white">Customer Management</h1>
        <p className="mt-1 text-xs text-slate-400">View registered customer accounts, activity counts, and account status.</p>
      </div>

      <div className="glass-panel rounded-2xl p-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, email, or phone..."
            className="w-full rounded-xl border border-white/10 bg-[#070912] py-2 pl-9 pr-3 text-xs text-white focus:border-violet-400/60 focus:outline-none"
          />
        </div>
      </div>

      <div className="glass-panel overflow-x-auto rounded-2xl p-5">
        {loading ? (
          <TableSkeleton rows={6} />
        ) : customers.length === 0 ? (
          <p className="py-10 text-center text-xs text-slate-400">No customers registered yet.</p>
        ) : (
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead className="border-b border-white/10 font-mono text-[10px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="pb-3">Customer</th>
                <th className="pb-3">Phone</th>
                <th className="pb-3">Orders</th>
                <th className="pb-3">Payments</th>
                <th className="pb-3">Joined</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {customers.map((c) => (
                <tr key={c.id}>
                  <td className="py-3.5">
                    <p className="font-semibold text-white">{c.name}</p>
                    <p className="text-slate-400">{c.email}</p>
                  </td>
                  <td className="py-3.5 text-slate-300">{c.phone || '—'}</td>
                  <td className="py-3.5 font-mono text-white">{c._count.orders}</td>
                  <td className="py-3.5 font-mono text-white">{c._count.payments}</td>
                  <td className="py-3.5 text-slate-400">{formatDate(c.createdAt)}</td>
                  <td className="py-3.5">
                    <span className={`rounded-full border px-2 py-0.5 font-mono text-[10px] ${c.status === 'ACTIVE' ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300' : 'border-rose-400/30 bg-rose-500/15 text-rose-300'}`}>
                      {c.status}
                    </span>
                  </td>
                  <td className="py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => setConfirmTarget(c)}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] text-slate-200 hover:border-violet-400/40"
                    >
                      {c.status === 'ACTIVE' ? <UserX className="h-3.5 w-3.5 text-rose-300" /> : <UserCheck className="h-3.5 w-3.5 text-emerald-300" />}
                      {c.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title={confirmTarget?.status === 'ACTIVE' ? 'Suspend Customer Account?' : 'Activate Customer Account?'}
        description={
          confirmTarget?.status === 'ACTIVE'
            ? `Suspending ${confirmTarget.email} will immediately revoke all active sessions.`
            : `Restore access for ${confirmTarget?.email}.`
        }
        confirmLabel={confirmTarget?.status === 'ACTIVE' ? 'Suspend Account' : 'Activate'}
        danger={confirmTarget?.status === 'ACTIVE'}
        onCancel={() => setConfirmTarget(null)}
        onConfirm={() => confirmTarget && toggleStatus(confirmTarget)}
      />
    </div>
  );
}
