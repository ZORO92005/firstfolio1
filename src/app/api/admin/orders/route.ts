import { NextRequest, NextResponse } from 'next/server';
import type { OrderStatus, Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireApiAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const session = await requireApiAdmin();
  if (!session) {
    return NextResponse.json({ error: 'Admin authorization required.' }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status') || '';
  const q = (searchParams.get('q') || '').trim();

  const where: Prisma.OrderWhereInput = {};
  if (status && status !== 'ALL') {
    where.status = status as OrderStatus;
  }
  if (q) {
    where.OR = [
      { orderNumber: { contains: q, mode: 'insensitive' } },
      { customerName: { contains: q, mode: 'insensitive' } },
      { customerEmail: { contains: q, mode: 'insensitive' } },
      { profession: { contains: q, mode: 'insensitive' } },
    ];
  }

  const orders = await prisma.order.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      package: { select: { name: true, slug: true } },
      quotations: { orderBy: { version: 'desc' }, take: 1 },
      payments: { orderBy: { createdAt: 'desc' } },
      campaignBooking: { select: { bookingNumber: true } },
      _count: { select: { messages: true, previews: true, files: true } },
    },
    take: 150,
  });

  return NextResponse.json({ orders });
}
