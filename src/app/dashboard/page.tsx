import Link from 'next/link';
import {
  Package,
  CreditCard,
  Bell,
  ArrowRight,
  PlusCircle,
  FileText,
  Sparkles,
} from 'lucide-react';
import { requireCustomerSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { ORDER_STATUS_META, formatDate, formatINR } from '@/lib/utils';
import { StudioButton } from '@/components/animations/MotionPrimitives';
import { StudioBadge } from '@/components/ui/Primitives';

export const dynamic = 'force-dynamic';

export default async function CustomerDashboardPage() {
  const session = await requireCustomerSession();

  const [orders, notifications] = await Promise.all([
    prisma.order.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
      include: {
        package: { select: { name: true } },
        quotations: { orderBy: { version: 'desc' }, take: 1 },
        payments: { orderBy: { createdAt: 'desc' }, include: { invoice: true } },
        campaignBooking: { select: { bookingNumber: true } },
      },
    }),
    prisma.notification.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
      take: 8,
    }),
  ]);

  const activeOrder = orders.find(
    (o) => !['DELIVERED', 'CANCELLED', 'REJECTED'].includes(o.status)
  );
  const allPayments = orders.flatMap((o) =>
    o.payments.map((p) => ({ ...p, orderNumber: o.orderNumber, orderId: o.id }))
  );
  const pendingOrdersCount = orders.filter((o) =>
    ['WAITING_FOR_ADVANCE', 'WAITING_FOR_FINAL_PAYMENT'].includes(o.status)
  ).length;
  const totalVerifiedPaise = allPayments
    .filter((p) => p.status === 'VERIFIED')
    .reduce((sum, p) => sum + p.amountPaise, 0);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <StudioBadge tone="violet">Customer Portal</StudioBadge>
          <h1 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
            Welcome, {session.user.name.split(' ')[0]}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Track orders, approve quotations, review previews, manage payments, and download deliverables.
          </p>
        </div>
        <StudioButton href="/order" variant="primary" size="md">
          <PlusCircle className="h-4 w-4" />
          New Portfolio Request
        </StudioButton>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="glass-panel rounded-2xl p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400">Total Orders</p>
          <p className="mt-2 font-display text-3xl font-bold text-white">{orders.length}</p>
        </div>
        <div className="glass-panel rounded-2xl p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400">Active Order</p>
          <p className="mt-2 font-mono text-lg font-bold text-violet-300">
            {activeOrder ? activeOrder.orderNumber : 'None'}
          </p>
          {activeOrder && (
            <p className="mt-1 text-xs text-slate-400">
              {ORDER_STATUS_META[activeOrder.status].label}
            </p>
          )}
        </div>
        <div className="glass-panel rounded-2xl p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400">Pending Payment Actions</p>
          <p className="mt-2 font-display text-3xl font-bold text-amber-300">{pendingOrdersCount}</p>
        </div>
        <div className="glass-panel rounded-2xl p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400">Total Paid (Verified)</p>
          <p className="mt-2 font-display text-3xl font-bold text-emerald-300">
            {formatINR(totalVerifiedPaise, { showDecimals: totalVerifiedPaise % 100 !== 0 })}
          </p>
        </div>
      </div>

      {/* My Orders */}
      <div className="glass-panel rounded-3xl p-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-white">
            <Package className="h-5 w-5 text-violet-400" />
            My Orders
          </h2>
        </div>

        {orders.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm text-slate-400">You have not submitted any portfolio requests yet.</p>
            <div className="mt-5">
              <StudioButton href="/order" variant="primary" size="md">
                Start Your First Portfolio
                <ArrowRight className="h-4 w-4" />
              </StudioButton>
            </div>
          </div>
        ) : (
          <div className="mt-4 divide-y divide-white/[0.07]">
            {orders.map((order) => {
              const meta = ORDER_STATUS_META[order.status];
              return (
                <div
                  key={order.id}
                  className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-sm font-bold text-white">
                        {order.orderNumber}
                      </span>
                      <span className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${meta.badgeClass}`}>
                        {meta.label}
                      </span>
                      {order.isLaunchOffer && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-violet-400/30 bg-violet-500/15 px-2.5 py-0.5 font-mono text-[10px] text-violet-200">
                          <Sparkles className="h-3 w-3" /> Launch Offer
                          {order.campaignBooking ? ` #${order.campaignBooking.bookingNumber}` : ''}
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-xs text-slate-400">
                      {order.package?.name || order.portfolioType} · Submitted {formatDate(order.createdAt)}
                      {order.assignedDeliveryDate ? ` · Est. delivery ${formatDate(order.assignedDeliveryDate)}` : ''}
                    </p>
                  </div>
                  <Link
                    href={`/dashboard/orders/${order.id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-white transition hover:border-violet-400/50 hover:bg-violet-500/15"
                  >
                    Manage Order
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Payments & Notifications Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass-panel rounded-3xl p-6">
          <h2 className="flex items-center gap-2 border-b border-white/10 pb-4 font-display text-lg font-bold text-white">
            <CreditCard className="h-5 w-5 text-sky-400" />
            Payments &amp; Invoices
          </h2>
          {allPayments.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-400">
              No payment transactions recorded yet.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-white/[0.06] text-xs">
              {allPayments.slice(0, 8).map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-medium text-white">
                      {p.orderNumber} · {p.paymentType}
                    </p>
                    <p className="text-slate-400">
                      {formatINR(p.amountPaise, { showDecimals: true })} · {p.status} · {p.provider}
                    </p>
                  </div>
                  {p.invoice && (
                    <a
                      href={`/api/invoices/${p.invoice.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-violet-300 hover:text-white"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      Invoice
                    </a>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="glass-panel rounded-3xl p-6">
          <h2 className="flex items-center gap-2 border-b border-white/10 pb-4 font-display text-lg font-bold text-white">
            <Bell className="h-5 w-5 text-violet-400" />
            Latest Updates
          </h2>
          {notifications.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-400">No updates yet.</p>
          ) : (
            <ul className="mt-3 divide-y divide-white/[0.06] text-xs">
              {notifications.map((n) => (
                <li key={n.id} className="py-3">
                  <p className="font-semibold text-white">{n.title}</p>
                  <p className="mt-1 text-slate-400">{n.body}</p>
                  <p className="mt-1 font-mono text-[10px] text-slate-500">{formatDate(n.createdAt)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
