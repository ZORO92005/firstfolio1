import { NextRequest, NextResponse } from 'next/server';
import { OrderStatus, PreviewStatus, SenderRole } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { getSession, isAdminRole } from '@/lib/auth';
import { previewFeedbackSchema } from '@/lib/validations';
import { verifyRequestOrigin } from '@/lib/security';
import { createNotificationAndMaybeEmail } from '@/lib/audit';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyRequestOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const { id } = await context.params;
  const preview = await prisma.projectPreview.findUnique({
    where: { id },
    include: { order: true },
  });
  if (!preview) {
    return NextResponse.json({ error: 'Preview not found.' }, { status: 404 });
  }

  if (preview.order.userId !== session.user.id && !isAdminRole(session.user.role)) {
    return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = previewFeedbackSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid feedback payload.' }, { status: 400 });
  }

  const { action, feedback } = parsed.data;
  if (action === 'REQUEST_REVISION' && feedback.trim().length < 5) {
    return NextResponse.json({ error: 'Please describe the changes you would like (at least 5 characters).' }, { status: 400 });
  }

  const nextPreviewStatus =
    action === 'APPROVE' ? PreviewStatus.APPROVED : PreviewStatus.CHANGES_REQUESTED;
  const nextOrderStatus =
    action === 'APPROVE' ? OrderStatus.WAITING_FOR_FINAL_PAYMENT : OrderStatus.REVISION;

  await prisma.$transaction(async (tx) => {
    await tx.projectPreview.update({
      where: { id: preview.id },
      data: { status: nextPreviewStatus, customerFeedback: feedback || null },
    });

    if (action === 'REQUEST_REVISION') {
      await tx.revisionRequest.create({
        data: {
          orderId: preview.orderId,
          previewId: preview.id,
          userId: session.user.id,
          description: feedback,
          status: 'OPEN',
        },
      });
    }

    await tx.order.update({
      where: { id: preview.orderId },
      data: { status: nextOrderStatus },
    });

    await tx.orderActivity.create({
      data: {
        orderId: preview.orderId,
        actorUserId: session.user.id,
        actorRole: SenderRole.CUSTOMER,
        action: action === 'APPROVE' ? 'PREVIEW_APPROVED' : 'REVISION_REQUESTED',
        fromStatus: preview.order.status,
        toStatus: nextOrderStatus,
        note: feedback || (action === 'APPROVE' ? 'Customer approved preview.' : 'Customer requested revision.'),
      },
    });
  });

  await createNotificationAndMaybeEmail({
    targetRole: SenderRole.ADMIN,
    orderId: preview.orderId,
    type: action === 'APPROVE' ? 'PREVIEW_APPROVED' : 'REVISION_REQUESTED',
    title: `${action === 'APPROVE' ? 'Preview Approved' : 'Revision Requested'} — ${preview.order.orderNumber}`,
    body: feedback || `${session.user.name} approved preview v${preview.version}.`,
    link: `/control-center/orders?selected=${preview.orderId}`,
    emailTo: process.env.ADMIN_NOTIFICATION_EMAIL || null,
  });

  return NextResponse.json({ status: nextPreviewStatus, orderStatus: nextOrderStatus });
}
