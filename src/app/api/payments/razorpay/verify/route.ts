import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { PaymentStatus, SenderRole } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { getSession, isAdminRole } from '@/lib/auth';
import { verifyRequestOrigin } from '@/lib/security';
import { verifyRazorpayPaymentSignature } from '@/services/razorpay';
import { finalizeVerifiedPaymentTx } from '@/services/campaign';
import { createNotificationAndMaybeEmail, recordAuditLog } from '@/lib/audit';

const verifySchema = z.object({
  paymentId: z.string().min(1),
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(10),
});

export async function POST(req: NextRequest) {
  if (!verifyRequestOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = verifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid verification payload.' }, { status: 400 });
  }

  const { paymentId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = parsed.data;

  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
    include: { order: true },
  });
  if (!payment) {
    return NextResponse.json({ error: 'Payment record not found.' }, { status: 404 });
  }
  if (payment.order.userId !== session.user.id && !isAdminRole(session.user.role)) {
    return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
  }
  if (payment.razorpayOrderId !== razorpay_order_id) {
    return NextResponse.json({ error: 'Payment order mismatch.' }, { status: 400 });
  }

  // Cryptographic HMAC-SHA256 verification on the server
  const valid = verifyRazorpayPaymentSignature({
    razorpayOrderId: razorpay_order_id,
    razorpayPaymentId: razorpay_payment_id,
    razorpaySignature: razorpay_signature,
  });

  if (!valid) {
    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: PaymentStatus.FAILED,
        failureReason: 'Invalid cryptographic payment signature.',
      },
    });
    await recordAuditLog({
      actorUserId: session.user.id,
      actorEmail: session.user.email,
      action: 'PAYMENT_SIGNATURE_INVALID',
      entityType: 'Payment',
      entityId: payment.id,
      metadata: { razorpay_order_id, razorpay_payment_id },
    });
    return NextResponse.json({ error: 'Payment signature verification failed.' }, { status: 400 });
  }

  try {
    const result = await finalizeVerifiedPaymentTx({
      paymentId: payment.id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
      actorRole: SenderRole.CUSTOMER,
    });

    if (!result.alreadyVerified) {
      await createNotificationAndMaybeEmail({
        userId: payment.order.userId,
        targetRole: SenderRole.CUSTOMER,
        orderId: payment.orderId,
        type: 'PAYMENT_VERIFIED',
        title: `Payment Verified — ${payment.order.orderNumber}`,
        body: `We verified your ${payment.paymentType} payment of ₹${(payment.amountPaise / 100).toFixed(2)}.${
          result.bookingNumber ? ` Launch offer slot #${result.bookingNumber} is officially confirmed.` : ''
        }`,
        link: `/dashboard/orders/${payment.orderId}`,
        emailTo: payment.order.customerEmail,
      });

      await createNotificationAndMaybeEmail({
        targetRole: SenderRole.ADMIN,
        orderId: payment.orderId,
        type: 'PAYMENT_VERIFIED',
        title: `Payment Verified: ${payment.order.orderNumber}`,
        body: `₹${(payment.amountPaise / 100).toFixed(2)} (${payment.paymentType}) verified via Razorpay.`,
        link: `/control-center/payments`,
        emailTo: process.env.ADMIN_NOTIFICATION_EMAIL || null,
      });
    }

    return NextResponse.json({
      verified: true,
      paymentId: payment.id,
      invoiceNumber: result.invoice?.invoiceNumber ?? null,
      bookingNumber: result.bookingNumber,
    });
  } catch (err) {
    console.error('[Razorpay verify] Transaction error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to finalize verified payment.' },
      { status: 409 }
    );
  }
}
