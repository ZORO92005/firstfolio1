import { NextRequest, NextResponse } from 'next/server';
import { OrderStatus, QuotationStatus, SenderRole } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { getSession, isAdminRole } from '@/lib/auth';
import { respondQuotationSchema } from '@/lib/validations';
import { verifyRequestOrigin } from '@/lib/security';
import { createNotificationAndMaybeEmail, recordAuditLog } from '@/lib/audit';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyRequestOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const { id } = await context.params;
  const quotation = await prisma.quotation.findUnique({
    where: { id },
    include: { order: true },
  });
  if (!quotation) {
    return NextResponse.json({ error: 'Quotation not found.' }, { status: 404 });
  }

  if (quotation.order.userId !== session.user.id && !isAdminRole(session.user.role)) {
    return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
  }

  if (quotation.status !== QuotationStatus.SENT) {
    return NextResponse.json(
      { error: 'Only sent quotations awaiting response can be updated.' },
      { status: 409 }
    );
  }

  if (quotation.expiresAt && quotation.expiresAt.getTime() < Date.now()) {
    await prisma.quotation.update({
      where: { id: quotation.id },
      data: { status: QuotationStatus.EXPIRED },
    });
    return NextResponse.json(
      { error: 'This quotation has expired. Please request an updated quote.' },
      { status: 410 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = respondQuotationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid quotation response.' }, { status: 400 });
  }

  const { action, feedback } = parsed.data;
  const nextQuoteStatus: QuotationStatus =
    action === 'ACCEPT'
      ? QuotationStatus.ACCEPTED
      : action === 'REQUEST_CHANGES'
      ? QuotationStatus.CHANGES_REQUESTED
      : QuotationStatus.REJECTED;

  const nextOrderStatus: OrderStatus =
    action === 'ACCEPT'
      ? OrderStatus.WAITING_FOR_ADVANCE
      : action === 'REQUEST_CHANGES'
      ? OrderStatus.UNDER_REVIEW
      : OrderStatus.CANCELLED;

  const updated = await prisma.$transaction(async (tx) => {
    const q = await tx.quotation.update({
      where: { id: quotation.id },
      data: {
        status: nextQuoteStatus,
        customerFeedback: feedback || null,
        respondedAt: new Date(),
      },
    });

    await tx.order.update({
      where: { id: quotation.orderId },
      data: { status: nextOrderStatus },
    });

    await tx.orderActivity.create({
      data: {
        orderId: quotation.orderId,
        actorUserId: session.user.id,
        actorRole: SenderRole.CUSTOMER,
        action: `QUOTATION_${action}`,
        fromStatus: quotation.order.status,
        toStatus: nextOrderStatus,
        note: feedback || `Customer ${action.toLowerCase().replace('_', ' ')} quotation ${quotation.quotationNumber}.`,
      },
    });

    return q;
  });

  await createNotificationAndMaybeEmail({
    targetRole: SenderRole.ADMIN,
    orderId: quotation.orderId,
    type: `QUOTATION_${action}`,
    title: `Quotation ${action.replace('_', ' ')} — ${quotation.order.orderNumber}`,
    body: `${session.user.name} responded to quotation ${quotation.quotationNumber}.${feedback ? ` Note: ${feedback}` : ''}`,
    link: `/control-center/orders?selected=${quotation.orderId}`,
    emailTo: process.env.ADMIN_NOTIFICATION_EMAIL || null,
  });

  await recordAuditLog({
    actorUserId: session.user.id,
    actorEmail: session.user.email,
    actorRole: session.user.role,
    action: `QUOTATION_${action}`,
    entityType: 'Quotation',
    entityId: quotation.id,
    metadata: { orderId: quotation.orderId },
  });

  return NextResponse.json({ quotation: updated, orderStatus: nextOrderStatus });
}
