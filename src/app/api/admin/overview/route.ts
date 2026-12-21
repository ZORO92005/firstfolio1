import { NextResponse } from 'next/server';
import { PaymentStatus } from '@prisma/client';
import { prisma, isDatabaseConnectionError } from '@/lib/prisma';
import { requireApiAdmin } from '@/lib/auth';
import { isRazorpayConfigured, isRazorpayWebhookConfigured } from '@/services/razorpay';
import { isEmailConfigured } from '@/services/email';
import { getStorageStatusLabel } from '@/services/storage';
import { getLaunchCampaignSummary } from '@/services/campaign';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await requireApiAdmin();
  if (!session) {
    return NextResponse.json({ error: 'Admin authorization required.' }, { status: 403 });
  }

  try {
    const [
      totalCustomers,
      totalEnquiries,
      newOrders,
      activeProjects,
      completedProjects,
      verifiedRevAgg,
      pendingRevAgg,
      campaign,
      recentAudit,
      recentOrders,
    ] = await Promise.all([
      prisma.user.count({ where: { role: 'CUSTOMER' } }),
      prisma.contactEnquiry.count(),
      prisma.order.count({ where: { status: 'NEW_REQUEST' } }),
      prisma.order.count({
        where: {
          status: { in: ['CONFIRMED', 'DEVELOPMENT', 'PREVIEW_READY', 'REVISION', 'WAITING_FOR_FINAL_PAYMENT'] },
        },
      }),
      prisma.order.count({ where: { status: { in: ['COMPLETED', 'DELIVERED'] } } }),
      prisma.payment.aggregate({
        where: { status: PaymentStatus.VERIFIED },
        _sum: { amountPaise: true },
      }),
      prisma.payment.aggregate({
        where: { status: { in: [PaymentStatus.CREATED, PaymentStatus.PENDING] } },
        _sum: { amountPaise: true },
      }),
      getLaunchCampaignSummary(),
      prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 12 }),
      prisma.order.findMany({
        orderBy: { createdAt: 'desc' },
        take: 6,
        select: {
          id: true,
          orderNumber: true,
          customerName: true,
          portfolioType: true,
          isLaunchOffer: true,
          status: true,
          createdAt: true,
        },
      }),
    ]);

    return NextResponse.json({
      stats: {
        totalCustomers,
        totalEnquiries,
        newOrders,
        activeProjects,
        completedProjects,
        confirmedLaunchBookings: campaign?.confirmedBookings ?? 0,
        remainingLaunchSpots: campaign?.remainingBookings ?? 0,
        maxLaunchSpots: campaign?.maxBookings ?? 100,
        totalRevenuePaise: verifiedRevAgg._sum.amountPaise ?? 0,
        pendingPaymentsPaise: pendingRevAgg._sum.amountPaise ?? 0,
      },
      integrations: {
        databaseConnected: true,
        razorpayConfigured: isRazorpayConfigured(),
        razorpayWebhookConfigured: isRazorpayWebhookConfigured(),
        smtpConfigured: isEmailConfigured(),
        storage: getStorageStatusLabel(),
      },
      recentAudit,
      recentOrders,
    });
  } catch (err) {
    if (isDatabaseConnectionError(err)) {
      return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });
    }
    return NextResponse.json({ error: 'Failed to load overview metrics.' }, { status: 500 });
  }
}
