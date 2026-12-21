import { NextRequest, NextResponse } from 'next/server';
import { PaymentStatus, SenderRole } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { isRazorpayWebhookConfigured, verifyRazorpayWebhookSignature } from '@/services/razorpay';
import { finalizeVerifiedPaymentTx } from '@/services/campaign';
import { recordAuditLog } from '@/lib/audit';

export async function POST(req: NextRequest) {
  if (!isRazorpayWebhookConfigured()) {
    return NextResponse.json({ error: 'Webhook secret not configured.' }, { status: 503 });
  }

  const rawBody = await req.text();
  const signature = req.headers.get('x-razorpay-signature');

  if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: 'Invalid webhook signature.' }, { status: 401 });
  }

  let event: {
    event?: string;
    payload?: {
      payment?: {
        entity?: {
          id?: string;
          order_id?: string;
          status?: string;
          amount?: number;
          error_description?: string;
        };
      };
    };
  };

  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: 'Malformed JSON body.' }, { status: 400 });
  }

  const entity = event.payload?.payment?.entity;
  if (!entity?.order_id) {
    return NextResponse.json({ received: true });
  }

  const payment = await prisma.payment.findUnique({
    where: { razorpayOrderId: entity.order_id },
  });

  if (!payment) {
    return NextResponse.json({ received: true, ignored: true });
  }

  if (event.event === 'payment.captured' && entity.id) {
    if (entity.amount !== undefined && entity.amount !== payment.amountPaise) {
      await recordAuditLog({
        action: 'WEBHOOK_AMOUNT_MISMATCH',
        entityType: 'Payment',
        entityId: payment.id,
        metadata: { expected: payment.amountPaise, received: entity.amount },
      });
      return NextResponse.json({ error: 'Amount mismatch.' }, { status: 400 });
    }

    await finalizeVerifiedPaymentTx({
      paymentId: payment.id,
      razorpayPaymentId: entity.id,
      actorRole: SenderRole.SYSTEM,
      note: `Verified automatically via Razorpay webhook (${entity.id}).`,
    });
  } else if (event.event === 'payment.failed') {
    if (payment.status !== PaymentStatus.VERIFIED) {
      await prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: PaymentStatus.FAILED,
          failureReason: entity.error_description || 'Payment failed at gateway.',
        },
      });
    }
  }

  await recordAuditLog({
    action: `RAZORPAY_WEBHOOK_${(event.event || 'UNKNOWN').toUpperCase()}`,
    entityType: 'Payment',
    entityId: payment.id,
    metadata: { razorpayPaymentId: entity.id },
  });

  return NextResponse.json({ received: true });
}
