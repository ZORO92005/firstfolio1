import { NextRequest, NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireApiAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const session = await requireApiAdmin();
  if (!session) {
    return NextResponse.json({ error: 'Admin authorization required.' }, { status: 403 });
  }

  const q = (new URL(req.url).searchParams.get('q') || '').trim();
  const where: Prisma.UserWhereInput = { role: 'CUSTOMER' };
  if (q) {
    where.OR = [
      { name: { contains: q, mode: 'insensitive' } },
      { email: { contains: q, mode: 'insensitive' } },
      { phone: { contains: q, mode: 'insensitive' } },
    ];
  }

  const customers = await prisma.user.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      status: true,
      lastLoginAt: true,
      createdAt: true,
      customerProfile: true,
      _count: { select: { orders: true, payments: true } },
    },
    take: 200,
  });

  return NextResponse.json({ customers });
}
