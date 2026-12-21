import { NextRequest, NextResponse } from 'next/server';
import { SenderRole } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireApiAdmin } from '@/lib/auth';
import { orderStatusUpdateSchema } from '@/lib/validations';
import { verifyRequestOrigin } from '@/lib/security';
import { createNotificationAndMaybeEmail, recordAuditLog } from '@/lib/audit';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyRequestOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const session = await requireApiAdmin();
  if (!session) {
    return NextResponse.json({ error: 'Admin authorization required.' }, { status: 403 });
  }

  const { id } = await context.params;
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) {
    return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  const parsed = orderStatusUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid order update payload.' },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const assignedDeliveryDate =
    data.assignedDeliveryDate === null
      ? null
      : data.assignedDeliveryDate && !Number.isNaN(Date.parse(data.assignedDeliveryDate))
      ? new Date(data.assignedDeliveryDate)
      : order.assignedDeliveryDate;

  const updated = await prisma.$transaction(async (tx) => {
    const next = await tx.order.update({
      where: { id: order.id },
      data: {
        status: data.status,
        internalNotes: data.internalNotes !== undefined ? data.internalNotes : order.internalNotes,
        assignedDeliveryDate,
        liveSiteUrl: data.liveSiteUrl !== undefined ? data.liveSiteUrl || null : order.liveSiteUrl,
        deliveryNotes: data.deliveryNotes !== undefined ? data.deliveryNotes : order.deliveryNotes,
        sourceCodeUnlocked:
          data.sourceCodeUnlocked !== undefined ? data.sourceCodeUnlocked : order.sourceCodeUnlocked,
        sourceCodeFileId:
          data.sourceCodeFileId !== undefined ? data.sourceCodeFileId || null : order.sourceCodeFileId,
      },
    });

    await tx.orderActivity.create({
      data: {
        orderId: order.id,
        actorUserId: session.user.id,
        actorRole: SenderRole.ADMIN,
        action: order.status !== data.status ? 'STATUS_CHANGED' : 'ORDER_UPDATED',
        fromStatus: order.status,
        toStatus: data.status,
        note: data.note || `Order updated by ${session.user.name}.`,
      },
    });

    return next;
  });

  if (order.status !== data.status) {
    await createNotificationAndMaybeEmail({
      userId: order.userId,
      targetRole: SenderRole.CUSTOMER,
      orderId: order.id,
      type: 'ORDER_STATUS_UPDATED',
      title: `Order ${order.orderNumber} → ${data.status.replace(/_/g, ' ')}`,
      body: data.note || `Your order status has moved to ${data.status.replace(/_/g, ' ')}.`,
      link: `/dashboard/orders/${order.id}`,
      emailTo: order.customerEmail,
    });
  }

  await recordAuditLog({
    actorUserId: session.user.id,
    actorEmail: session.user.email,
    actorRole: session.user.role,
    action: 'ADMIN_ORDER_UPDATED',
    entityType: 'Order',
    entityId: order.id,
    metadata: { from: order.status, to: data.status, sourceCodeUnlocked: updated.sourceCodeUnlocked },
  });

  return NextResponse.json({ order: updated });
}
