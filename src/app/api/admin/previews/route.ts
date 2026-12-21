import { NextRequest, NextResponse } from 'next/server';
import { OrderStatus, PreviewStatus, SenderRole } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireApiAdmin } from '@/lib/auth';
import { previewCreateSchema } from '@/lib/validations';
import { verifyRequestOrigin } from '@/lib/security';
import { createNotificationAndMaybeEmail } from '@/lib/audit';

export async function POST(req: NextRequest) {
  if (!verifyRequestOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const session = await requireApiAdmin();
  if (!session) {
    return NextResponse.json({ error: 'Admin authorization required.' }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = previewCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid preview details.' },
      { status: 400 }
    );
  }

  const order = await prisma.order.findUnique({
    where: { id: parsed.data.orderId },
    include: { previews: { orderBy: { version: 'desc' }, take: 1 } },
  });
  if (!order) {
    return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
  }

  const version = (order.previews[0]?.version ?? 0) + 1;

  const preview = await prisma.$transaction(async (tx) => {
    await tx.projectPreview.updateMany({
      where: { orderId: order.id, status: PreviewStatus.ACTIVE },
      data: { status: PreviewStatus.SUPERSEDED },
    });

    const created = await tx.projectPreview.create({
      data: {
        orderId: order.id,
        version,
        title: parsed.data.title,
        previewUrl: parsed.data.previewUrl,
        notes: parsed.data.notes || null,
        status: PreviewStatus.ACTIVE,
        createdByAdminId: session.user.id,
      },
    });

    await tx.order.update({
      where: { id: order.id },
      data: { status: OrderStatus.PREVIEW_READY },
    });

    await tx.orderActivity.create({
      data: {
        orderId: order.id,
        actorUserId: session.user.id,
        actorRole: SenderRole.ADMIN,
        action: 'PREVIEW_PUBLISHED',
        fromStatus: order.status,
        toStatus: OrderStatus.PREVIEW_READY,
        note: `Preview v${version} published: ${parsed.data.title}`,
      },
    });

    return created;
  });

  await createNotificationAndMaybeEmail({
    userId: order.userId,
    targetRole: SenderRole.CUSTOMER,
    orderId: order.id,
    type: 'PREVIEW_READY',
    title: `Preview Ready — ${order.orderNumber}`,
    body: `Preview v${version} (${parsed.data.title}) is live for your review inside your dashboard.`,
    link: `/dashboard/orders/${order.id}`,
    emailTo: order.customerEmail,
  });

  return NextResponse.json({ preview }, { status: 201 });
}
