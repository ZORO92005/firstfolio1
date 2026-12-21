import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { PaymentProvider, PaymentStatus, PaymentType, QuotationStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { getSession, isAdminRole } from '@/lib/auth';
import { verifyRequestOrigin } from '@/lib/security';
import {
  createRazorpayOrder,
  getRazorpayPublicKeyId,
  isRazorpayConfigured,
} from '@/services/razorpay';

const createPaymentSchema = z.object({
  orderId: z.string().min(1),
  paymentType: z.enum(['ADVANCE', 'FINAL']),
});

export async function POST(req: NextRequest) {
  if (!verifyRequestOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  if (!isRazorpayConfigured()) {
    return NextResponse.json(
      {
        error:
          'Online payment gateway (Razorpay) is not configured yet. Please contact the studio for verified manual payment instructions.',
        configured: false,
      },
      { status: 503 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = createPaymentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid payment request.' }, { status: 400 });
  }

  const { orderId, paymentType } = parsed.data;
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      quotations: {
        where: { status: QuotationStatus.ACCEPTED },
        orderBy: { version: 'desc' },
        take: 1,
      },
      payments: {
        where: { status: PaymentStatus.VERIFIED },
      },
    },
  });

  if (!order) {
    return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
  }
  if (order.userId !== session.user.id && !isAdminRole(session.user.role)) {
    return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
  }

  const quotation = order.quotations[0];
  if (!quotation) {
    return NextResponse.json(
      { error: 'Please accept an active quotation before starting payment.' },
      { status: 409 }
    );
  }

  const alreadyPaidAdvance = order.payments.some(
    (p) => p.paymentType === PaymentType.ADVANCE || p.paymentType === PaymentType.FULL
  );
  const alreadyPaidFinal = order.payments.some(
    (p) => p.paymentType === PaymentType.FINAL || p.paymentType === PaymentType.FULL
  );

  // Server-enforced amount computation — NEVER trust client-supplied amounts!
  let amountPaise = 0;
  if (paymentType === 'ADVANCE') {
    if (alreadyPaidAdvance) {
      return NextResponse.json({ error: 'Advance payment has already been verified.' }, { status: 409 });
    }
    if (order.isLaunchOffer) {
      const campaign = await prisma.campaign.findUnique({
        where: { slug: 'launch-299' },
        include: { _count: { select: { bookings: true } } },
      });
      if (!campaign || !campaign.isActive || campaign._count.bookings >= campaign.maxBookings) {
        return NextResponse.json(
          { error: 'All ₹299 Launch Offer slots have been claimed.' },
          { status: 409 }
        );
      }
    }
    amountPaise = quotation.advanceAmountPaise;
  } else {
    if (!alreadyPaidAdvance) {
      return NextResponse.json({ error: 'Complete advance payment first.' }, { status: 409 });
    }
    if (alreadyPaidFinal) {
      return NextResponse.json({ error: 'Final payment has already been verified.' }, { status: 409 });
    }
    amountPaise = quotation.finalAmountPaise;
  }

  if (amountPaise < 100) {
    return NextResponse.json({ error: 'Invalid payable amount on quotation.' }, { status: 400 });
  }

  try {
    const idempotencyKey = `${order.id}:${paymentType}:${quotation.id}:${crypto.randomUUID().slice(0, 8)}`;
    const rzpOrder = await createRazorpayOrder({
      amountPaise,
      receipt: `${order.orderNumber}-${paymentType}`.slice(0, 40),
      notes: {
        orderId: order.id,
        orderNumber: order.orderNumber,
        paymentType,
        quotationId: quotation.id,
      },
    });

    const payment = await prisma.payment.create({
      data: {
        orderId: order.id,
        userId: session.user.id,
        quotationId: quotation.id,
        paymentType: paymentType as PaymentType,
        provider: PaymentProvider.RAZORPAY,
        status: PaymentStatus.CREATED,
        amountPaise: rzpOrder.amount,
        currency: rzpOrder.currency || 'INR',
        razorpayOrderId: rzpOrder.id,
        idempotencyKey,
        metadata: { receipt: rzpOrder.receipt },
      },
    });

    return NextResponse.json({
      paymentId: payment.id,
      razorpayOrderId: rzpOrder.id,
      amountPaise: rzpOrder.amount,
      currency: rzpOrder.currency || 'INR',
      keyId: getRazorpayPublicKeyId(),
      customer: {
        name: order.customerName,
        email: order.customerEmail,
        contact: order.customerPhone,
      },
    });
  } catch (err) {
    console.error('[Razorpay create-order] Error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to initiate payment.' },
      { status: 502 }
    );
  }
}
