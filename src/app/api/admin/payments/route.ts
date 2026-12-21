import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireApiAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await requireApiAdmin();
  if (!session) {
    return NextResponse.json({ error: 'Admin authorization required.' }, { status: 403 });
  }

  const payments = await prisma.payment.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      order: { select: { id: true, orderNumber: true, customerName: true, customerEmail: true } },
      invoice: { select: { id: true, invoiceNumber: true } },
      campaignBooking: { select: { bookingNumber: true } },
    },
    take: 200,
  });

  return NextResponse.json({ payments });
}
