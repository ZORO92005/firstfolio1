import { NextRequest, NextResponse } from 'next/server';
import { PaymentProvider, PaymentStatus, SenderRole } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireApiAdmin } from '@/lib/auth';
import { manualPaymentSchema } from '@/lib/validations';
import { verifyRequestOrigin } from '@/lib/security';
import { finalizeVerifiedPaymentTx } from '@/services/campaign';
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
  const parsed = manualPaymentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid manual payment payload.' },
      { status: 400 }
    );
  }

  const order = await prisma.order.findUnique({ where: { id: parsed.data.orderId } });
  if (!order) {
    return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
  }

  const amountPaise = Math.round(parsed.data.amountRupees * 100);
  const payment = await prisma.payment.create({
    data: {
      orderId: order.id,
      userId: order.userId,
      quotationId: parsed.data.quotationId || null,
      paymentType: parsed.data.paymentType,
      provider: PaymentProvider.MANUAL,
      status: PaymentStatus.PENDING,
      amountPaise,
      manualReference: parsed.data.manualReference,
      manualEvidenceFileId: parsed.data.manualEvidenceFileId || null,
      idempotencyKey: `manual:${order.id}:${parsed.data.manualReference}`,
      metadata: { recordedBy: session.user.email, note: parsed.data.note },
    },
  });

  try {
    const result = await finalizeVerifiedPaymentTx({
      paymentId: payment.id,
      verifiedByAdminId: session.user.id,
      actorRole: SenderRole.ADMIN,
      note:
        parsed.data.note ||
        `Manual payment verified (Ref: ${parsed.data.manualReference}) by ${session.user.name}.`,
    });

    await createNotificationAndMaybeEmail({
      userId: order.userId,
      targetRole: SenderRole.CUSTOMER,
      orderId: order.id,
      type: 'PAYMENT_VERIFIED',
      title: `Payment Recorded — ${order.orderNumber}`,
      body: `We verified your ${parsed.data.paymentType} payment of ₹${(amountPaise / 100).toFixed(2)} (Ref: ${parsed.data.manualReference}).`,
      link: `/dashboard/orders/${order.id}`,
      emailTo: order.customerEmail,
    });

    await recordAuditLog({
      actorUserId: session.user.id,
      actorEmail: session.user.email,
      actorRole: session.user.role,
      action: 'ADMIN_MANUAL_PAYMENT_VERIFIED',
      entityType: 'Payment',
      entityId: payment.id,
      metadata: {
        orderId: order.id,
        amountPaise,
        manualReference: parsed.data.manualReference,
        bookingNumber: result.bookingNumber,
      },
    });

    return NextResponse.json({ payment: result.payment, bookingNumber: result.bookingNumber, invoice: result.invoice }, { status: 201 });
  } catch (err) {
    // Clean up unverified manual row if campaign limit was reached
    await prisma.payment.delete({ where: { id: payment.id } }).catch(() => {});
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to verify manual payment.' },
      { status: 409 }
    );
  }
}
