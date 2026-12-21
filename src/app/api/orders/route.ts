import { NextRequest, NextResponse } from 'next/server';
import { Prisma, OrderStatus, SenderRole } from '@prisma/client';
import { prisma, isDatabaseConnectionError } from '@/lib/prisma';
import { createOrderSchema } from '@/lib/validations';
import { getSession, isAdminRole } from '@/lib/auth';
import { checkRateLimit, getClientIp, verifyRequestOrigin } from '@/lib/security';
import { generateCodeNumber } from '@/lib/utils';
import { createNotificationAndMaybeEmail, recordAuditLog } from '@/lib/audit';

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  try {
    const orders = await prisma.order.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
      include: {
        package: { select: { id: true, name: true, slug: true, pricePaise: true, isCustomQuote: true } },
        quotations: { orderBy: { version: 'desc' }, take: 1 },
        payments: { orderBy: { createdAt: 'desc' } },
        campaignBooking: { select: { bookingNumber: true, confirmedAt: true } },
        _count: { select: { messages: true, previews: true } },
      },
    });
    return NextResponse.json({ orders });
  } catch (err) {
    if (isDatabaseConnectionError(err)) {
      return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });
    }
    return NextResponse.json({ error: 'Unable to fetch orders.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!verifyRequestOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const ip = getClientIp(req);
  const limit = checkRateLimit(`order-create:${ip}`, 10, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many order submissions from this IP. Please try again shortly.' },
      { status: 429 }
    );
  }

  try {
    const session = await getSession();
    const body = await req.json().catch(() => null);
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Please check your order details.' },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const referenceUrls = input.referenceUrls.filter(Boolean);
    const preferredDate =
      input.preferredDeliveryDate && !Number.isNaN(Date.parse(input.preferredDeliveryDate))
        ? new Date(input.preferredDeliveryDate)
        : null;

    // Resolve package securely from DB (accept either id or slug)
    let packageId: string | null = null;
    if (input.packageId) {
      const pkg = await prisma.package.findFirst({
        where: { OR: [{ id: input.packageId }, { slug: input.packageId }], isActive: true },
        select: { id: true },
      });
      packageId = pkg?.id ?? null;
    }

    // Check launch offer availability truthfully (does NOT book yet — only verified advance books!)
    let eligibleLaunchFlag = input.isLaunchOffer;
    if (eligibleLaunchFlag) {
      const campaign = await prisma.campaign.findUnique({
        where: { slug: 'launch-299' },
        include: { _count: { select: { bookings: true } } },
      });
      if (!campaign || !campaign.isActive || campaign._count.bookings >= campaign.maxBookings) {
        eligibleLaunchFlag = false;
      }
    }

    const orderNumber = generateCodeNumber('FF');

    const created = await prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          orderNumber,
          userId: session?.user.id ?? null,
          customerName: input.customerName,
          customerEmail: input.customerEmail.toLowerCase(),
          customerPhone: input.customerPhone,
          whatsappNumber: input.whatsappNumber || null,
          profession: input.profession,
          organization: input.organization || null,
          currentStage: input.currentStage,
          packageId,
          portfolioType: eligibleLaunchFlag ? 'BASIC_2D' : input.portfolioType,
          isLaunchOffer: eligibleLaunchFlag,
          designPreferences: input.designPreferences as Prisma.InputJsonValue,
          selectedSections: input.selectedSections as Prisma.InputJsonValue,
          additionalFeatures: input.additionalFeatures as Prisma.InputJsonValue,
          referenceUrls,
          budgetRange: input.budgetRange || null,
          preferredDeliveryDate: preferredDate,
          instructions: input.instructions || null,
          status: OrderStatus.NEW_REQUEST,
        },
      });

      // Safely link only files uploaded by this user (or unowned guest files from same order submission)
      if (input.uploadedFileIds.length > 0) {
        await tx.uploadedFile.updateMany({
          where: {
            id: { in: input.uploadedFileIds },
            orderId: null,
            category: { notIn: ['SOURCE_CODE', 'CMS_MEDIA', 'PAYMENT_EVIDENCE'] },
            OR: session
              ? [{ ownerUserId: session.user.id }, { ownerUserId: null }]
              : [{ ownerUserId: null }],
          },
          data: {
            orderId: order.id,
            ownerUserId: session?.user.id ?? null,
          },
        });
      }

      await tx.orderActivity.create({
        data: {
          orderId: order.id,
          actorUserId: session?.user.id ?? null,
          actorRole: session && isAdminRole(session.user.role) ? SenderRole.ADMIN : SenderRole.CUSTOMER,
          action: 'ORDER_CREATED',
          toStatus: OrderStatus.NEW_REQUEST,
          note: `Order request submitted (${eligibleLaunchFlag ? 'Launch Offer ₹299 requested' : input.portfolioType}). No charge applied.`,
        },
      });

      return order;
    });

    await createNotificationAndMaybeEmail({
      targetRole: SenderRole.ADMIN,
      orderId: created.id,
      type: 'NEW_ORDER',
      title: `New Portfolio Order: ${created.orderNumber}`,
      body: `${created.customerName} (${created.profession}) requested a ${
        eligibleLaunchFlag ? '₹299 Launch Offer 2D' : created.portfolioType
      } portfolio.`,
      link: `/control-center/orders?selected=${created.id}`,
      emailTo: process.env.ADMIN_NOTIFICATION_EMAIL || null,
    });

    await createNotificationAndMaybeEmail({
      userId: session?.user.id ?? null,
      targetRole: SenderRole.CUSTOMER,
      orderId: created.id,
      type: 'ORDER_CONFIRMATION',
      title: `Order Received — ${created.orderNumber}`,
      body: `Hi ${created.customerName}, we received your portfolio request (${created.orderNumber}). Our team will review it and send your written quotation shortly. You have not been charged.`,
      link: `/dashboard/orders/${created.id}`,
      emailTo: created.customerEmail,
    });

    await recordAuditLog({
      actorUserId: session?.user.id ?? null,
      actorEmail: created.customerEmail,
      actorRole: session?.user.role ?? 'GUEST',
      action: 'ORDER_CREATED',
      entityType: 'Order',
      entityId: created.id,
      ipAddress: ip,
      metadata: { orderNumber: created.orderNumber, isLaunchOffer: eligibleLaunchFlag },
    });

    return NextResponse.json(
      {
        order: {
          id: created.id,
          orderNumber: created.orderNumber,
          status: created.status,
          isLaunchOffer: created.isLaunchOffer,
        },
        launchOfferApplied: eligibleLaunchFlag,
        message: 'Order request submitted successfully! No payment has been charged.',
      },
      { status: 201 }
    );
  } catch (err) {
    if (isDatabaseConnectionError(err)) {
      return NextResponse.json(
        { error: 'Database is not connected yet. Configure DATABASE_URL to submit orders.' },
        { status: 503 }
      );
    }
    console.error('[Orders POST] Error:', err);
    return NextResponse.json({ error: 'Unable to submit order request.' }, { status: 500 });
  }
}
