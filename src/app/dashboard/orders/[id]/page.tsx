import { notFound } from 'next/navigation';
import { requireCustomerSession, isAdminRole } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { isRazorpayConfigured } from '@/services/razorpay';
import { OrderDetailClient, type OrderDetailPayload } from '@/components/dashboard/OrderDetailClient';

export const dynamic = 'force-dynamic';

export default async function CustomerOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireCustomerSession();
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      package: { select: { name: true } },
      campaignBooking: { select: { bookingNumber: true, confirmedAt: true } },
      quotations: { orderBy: { version: 'desc' } },
      payments: { orderBy: { createdAt: 'desc' }, include: { invoice: { select: { id: true, invoiceNumber: true } } } },
      previews: { orderBy: { version: 'desc' } },
      messages: { orderBy: { createdAt: 'asc' } },
      activities: { orderBy: { createdAt: 'desc' } },
      files: {
        where: { isDeleted: false },
        select: { id: true, originalName: true, category: true, sizeBytes: true },
      },
    },
  });

  if (!order) notFound();
  if (order.userId !== session.user.id && !isAdminRole(session.user.role)) notFound();

  const payload: OrderDetailPayload = {
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    portfolioType: order.portfolioType,
    isLaunchOffer: order.isLaunchOffer,
    assignedDeliveryDate: order.assignedDeliveryDate?.toISOString() ?? null,
    liveSiteUrl: order.liveSiteUrl,
    sourceCodeFileId: order.sourceCodeUnlocked ? order.sourceCodeFileId : null,
    sourceCodeUnlocked: order.sourceCodeUnlocked,
    deliveryNotes: order.deliveryNotes,
    createdAt: order.createdAt.toISOString(),
    package: order.package,
    campaignBooking: order.campaignBooking
      ? {
          bookingNumber: order.campaignBooking.bookingNumber,
          confirmedAt: order.campaignBooking.confirmedAt.toISOString(),
        }
      : null,
    quotations: order.quotations.map((q) => ({
      id: q.id,
      quotationNumber: q.quotationNumber,
      version: q.version,
      status: q.status,
      basePricePaise: q.basePricePaise,
      extrasTotalPaise: q.extrasTotalPaise,
      domainHostingPaise: q.domainHostingPaise,
      discountPaise: q.discountPaise,
      totalPricePaise: q.totalPricePaise,
      advanceAmountPaise: q.advanceAmountPaise,
      finalAmountPaise: q.finalAmountPaise,
      estimatedDeliveryDays: q.estimatedDeliveryDays,
      revisionLimit: q.revisionLimit,
      terms: q.terms,
      notes: q.notes,
      expiresAt: q.expiresAt?.toISOString() ?? null,
    })),
    payments: order.payments.map((p) => ({
      id: p.id,
      paymentType: p.paymentType,
      provider: p.provider,
      status: p.status,
      amountPaise: p.amountPaise,
      verifiedAt: p.verifiedAt?.toISOString() ?? null,
      invoice: p.invoice,
    })),
    previews: order.previews.map((pr) => ({
      id: pr.id,
      version: pr.version,
      title: pr.title,
      previewUrl: pr.previewUrl,
      notes: pr.notes,
      status: pr.status,
      customerFeedback: pr.customerFeedback,
      createdAt: pr.createdAt.toISOString(),
    })),
    messages: order.messages.map((m) => ({
      id: m.id,
      senderRole: m.senderRole,
      senderName: m.senderName,
      body: m.body,
      createdAt: m.createdAt.toISOString(),
    })),
    activities: order.activities.map((a) => ({
      id: a.id,
      action: a.action,
      note: a.note,
      createdAt: a.createdAt.toISOString(),
    })),
    files: order.files.filter(
      (f) => f.category !== 'PAYMENT_EVIDENCE' && (f.category !== 'SOURCE_CODE' || order.sourceCodeUnlocked)
    ),
  };

  return <OrderDetailClient order={payload} razorpayEnabled={isRazorpayConfigured()} />;
}
