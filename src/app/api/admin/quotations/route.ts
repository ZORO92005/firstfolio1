import { NextRequest, NextResponse } from 'next/server';
import { Prisma, OrderStatus, QuotationStatus, SenderRole } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireApiAdmin } from '@/lib/auth';
import { createQuotationSchema } from '@/lib/validations';
import { verifyRequestOrigin } from '@/lib/security';
import { generateCodeNumber } from '@/lib/utils';
import { createNotificationAndMaybeEmail, recordAuditLog } from '@/lib/audit';

export async function POST(req: NextRequest) {
  if (!verifyRequestOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const session = await requireApiAdmin();
  if (!session) {
    return NextResponse.json({ error: 'Admin authorization required.' }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = createQuotationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid quotation details.' },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const order = await prisma.order.findUnique({
    where: { id: input.orderId },
    include: { quotations: { orderBy: { version: 'desc' }, take: 1 } },
  });
  if (!order) {
    return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
  }

  const basePricePaise = Math.round(input.basePriceRupees * 100);
  const extrasTotalPaise = Math.round(input.extrasTotalRupees * 100);
  const domainHostingPaise = Math.round(input.domainHostingRupees * 100);
  const discountPaise = Math.round(input.discountRupees * 100);
  const totalPricePaise = Math.max(
    0,
    basePricePaise + extrasTotalPaise + domainHostingPaise - discountPaise
  );

  // Strict 50% advance / 50% final split (₹149.50 / ₹149.50 for ₹299 Launch Offer!)
  const advanceAmountPaise = Math.floor(totalPricePaise / 2);
  const finalAmountPaise = totalPricePaise - advanceAmountPaise;
  const version = (order.quotations[0]?.version ?? 0) + 1;

  const expiresAt =
    input.expiresAt && !Number.isNaN(Date.parse(input.expiresAt))
      ? new Date(input.expiresAt)
      : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  const lineItems =
    input.lineItems.length > 0
      ? input.lineItems.map((item) => ({
          title: item.title,
          description: item.description,
          quantity: item.quantity,
          unitPricePaise: Math.round(item.unitPriceRupees * 100),
          totalPaise: Math.round(item.unitPriceRupees * 100) * item.quantity,
        }))
      : [
          {
            title: input.isLaunchOffer ? 'Launch Offer 2D Portfolio' : `${order.portfolioType} Portfolio Package`,
            description: 'Custom portfolio development',
            quantity: 1,
            unitPricePaise: basePricePaise,
            totalPaise: basePricePaise,
          },
        ];

  const status: QuotationStatus = input.sendImmediately ? QuotationStatus.SENT : QuotationStatus.DRAFT;

  const quotation = await prisma.$transaction(async (tx) => {
    const q = await tx.quotation.create({
      data: {
        quotationNumber: generateCodeNumber('QT'),
        orderId: order.id,
        packageId: input.packageId || order.packageId,
        version,
        status,
        isLaunchOffer: input.isLaunchOffer,
        basePricePaise,
        extrasTotalPaise,
        domainHostingPaise,
        discountPaise,
        totalPricePaise,
        advanceAmountPaise,
        finalAmountPaise,
        estimatedDeliveryDays: input.estimatedDeliveryDays,
        revisionLimit: input.revisionLimit,
        lineItems: lineItems as Prisma.InputJsonValue,
        terms: input.terms || null,
        notes: input.notes || null,
        expiresAt,
        sentAt: input.sendImmediately ? new Date() : null,
      },
    });

    await tx.quotationRevision.create({
      data: {
        quotationId: q.id,
        version,
        changedByUserId: session.user.id,
        reason: input.sendImmediately ? 'Issued to customer' : 'Saved as draft',
        snapshot: {
          basePricePaise,
          extrasTotalPaise,
          domainHostingPaise,
          discountPaise,
          totalPricePaise,
          advanceAmountPaise,
          finalAmountPaise,
          lineItems,
        } as Prisma.InputJsonValue,
      },
    });

    if (input.sendImmediately) {
      await tx.order.update({
        where: { id: order.id },
        data: { status: OrderStatus.QUOTATION_SENT, isLaunchOffer: input.isLaunchOffer },
      });
      await tx.orderActivity.create({
        data: {
          orderId: order.id,
          actorUserId: session.user.id,
          actorRole: SenderRole.ADMIN,
          action: 'QUOTATION_SENT',
          fromStatus: order.status,
          toStatus: OrderStatus.QUOTATION_SENT,
          note: `Quotation ${q.quotationNumber} sent — Total ₹${(totalPricePaise / 100).toFixed(2)}.`,
        },
      });
    }

    return q;
  });

  if (input.sendImmediately) {
    await createNotificationAndMaybeEmail({
      userId: order.userId,
      targetRole: SenderRole.CUSTOMER,
      orderId: order.id,
      type: 'QUOTATION_SENT',
      title: `Quotation Ready for ${order.orderNumber}`,
      body: `Quotation ${quotation.quotationNumber} is ready in your dashboard. Total: ₹${(totalPricePaise / 100).toFixed(2)} (Advance: ₹${(advanceAmountPaise / 100).toFixed(2)}).`,
      link: `/dashboard/orders/${order.id}`,
      emailTo: order.customerEmail,
    });
  }

  await recordAuditLog({
    actorUserId: session.user.id,
    actorEmail: session.user.email,
    actorRole: session.user.role,
    action: 'ADMIN_QUOTATION_CREATED',
    entityType: 'Quotation',
    entityId: quotation.id,
    metadata: { orderId: order.id, totalPricePaise, sendImmediately: input.sendImmediately },
  });

  return NextResponse.json({ quotation }, { status: 201 });
}
