'use client';

import { useEffect, useState } from 'react';
import { TableSkeleton } from '@/components/loaders/Skeletons';
import { formatDateTime } from '@/lib/utils';

interface AuditRow {
  id: string;
  action: string;
  actorEmail: string | null;
  actorRole: string | null;
  entityType: string;
  entityId: string | null;
  ipAddress: string | null;
  createdAt: string;
}

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<AuditRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/audit-logs', { cache: 'no-store' })
      .then((r) => r.json())
      .then((json) => setLogs(json.logs || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-white">Security &amp; Audit Logs</h1>
        <p className="mt-1 text-xs text-slate-400">Chronological trail of logins, orders, quotations, payments, campaign updates, and CMS edits.</p>
      </div>
      <div className="glass-panel overflow-x-auto rounded-2xl p-5">
        {loading ? (
          <TableSkeleton rows={8} />
        ) : logs.length === 0 ? (
          <p className="py-10 text-center text-xs text-slate-400">No audit entries recorded yet.</p>
        ) : (
          <table className="w-full min-w-[700px] text-left text-xs">
            <thead className="border-b border-white/10 font-mono text-[10px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="pb-3">Timestamp</th>
                <th className="pb-3">Action</th>
                <th className="pb-3">Actor</th>
                <th className="pb-3">Entity</th>
                <th className="pb-3">IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {logs.map((l) => (
                <tr key={l.id}>
                  <td className="py-2.5 font-mono text-[11px] text-slate-400">{formatDateTime(l.createdAt)}</td>
                  <td className="py-2.5 font-mono text-violet-200">{l.action}</td>
                  <td className="py-2.5 text-slate-300">{l.actorEmail || 'system'} ({l.actorRole || '—'})</td>
                  <td className="py-2.5 text-slate-400">{l.entityType}</td>
                  <td className="py-2.5 font-mono text-[11px] text-slate-500">{l.ipAddress || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
