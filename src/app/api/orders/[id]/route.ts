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
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      package: true,
      activities: { orderBy: { createdAt: 'desc' } },
      quotations: { orderBy: { version: 'desc' }, include: { revisions: { orderBy: { version: 'desc' } } } },
      payments: { orderBy: { createdAt: 'desc' }, include: { invoice: true } },
      invoices: { orderBy: { issuedAt: 'desc' } },
      previews: { orderBy: { version: 'desc' }, include: { revisionRequests: { orderBy: { createdAt: 'desc' } } } },
      revisionRequests: { orderBy: { createdAt: 'desc' } },
      messages: { orderBy: { createdAt: 'asc' } },
      files: {
        where: { isDeleted: false },
        orderBy: { createdAt: 'desc' },
        select: { id: true, originalName: true, category: true, mimeType: true, sizeBytes: true, createdAt: true },
      },
      campaignBooking: true,
    },
  });

  if (!order) {
    return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
  }

  const admin = isAdminRole(session.user.role);
  if (!admin && order.userId !== session.user.id) {
    return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
  }

  // Strip internal admin notes & private source file IDs when locked for customers
  const safeOrder = admin
    ? order
    : {
        ...order,
        internalNotes: undefined,
        files: order.files.filter((f) => f.category !== 'PAYMENT_EVIDENCE' && (f.category !== 'SOURCE_CODE' || order.sourceCodeUnlocked)),
        sourceCodeFileId: order.sourceCodeUnlocked ? order.sourceCodeFileId : null,
      };

  return NextResponse.json({ order: safeOrder });
}
