import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession, isAdminRole } from '@/lib/auth';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const { id } = await context.params;
  const payment = await prisma.payment.findUnique({
    where: { id },
    include: {
      order: { select: { orderNumber: true, userId: true } },
      invoice: { select: { invoiceNumber: true, id: true } },
      campaignBooking: { select: { bookingNumber: true } },
    },
  });

  if (!payment) {
    return NextResponse.json({ error: 'Payment record not found.' }, { status: 404 });
  }

  if (!isAdminRole(session.user.role) && payment.order.userId !== session.user.id) {
    return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
  }

  return NextResponse.json({
    payment: {
      id: payment.id,
      orderNumber: payment.order.orderNumber,
      paymentType: payment.paymentType,
      provider: payment.provider,
      status: payment.status,
      amountPaise: payment.amountPaise,
      verifiedAt: payment.verifiedAt,
      invoiceId: payment.invoice?.id ?? null,
      invoiceNumber: payment.invoice?.invoiceNumber ?? null,
      bookingNumber: payment.campaignBooking?.bookingNumber ?? null,
      failureReason: payment.failureReason,
    },
  });
}
