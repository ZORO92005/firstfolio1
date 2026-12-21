import { NextRequest, NextResponse } from 'next/server';
import { SenderRole } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { getSession, isAdminRole } from '@/lib/auth';
import { messageSchema } from '@/lib/validations';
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
  const order = await prisma.order.findUnique({
    where: { id },
    select: { id: true, orderNumber: true, userId: true, customerEmail: true },
  });
  if (!order) {
    return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
  }

  const admin = isAdminRole(session.user.role);
  if (!admin && order.userId !== session.user.id) {
    return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = messageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Message is required.' },
      { status: 400 }
    );
  }

  const message = await prisma.message.create({
    data: {
      orderId: order.id,
      senderUserId: session.user.id,
      senderRole: admin ? SenderRole.ADMIN : SenderRole.CUSTOMER,
      senderName: admin ? `${session.user.name} (FirstFolio)` : session.user.name,
      body: parsed.data.body,
      isReadByAdmin: admin,
      isReadByCustomer: !admin,
    },
  });

  await createNotificationAndMaybeEmail({
    userId: admin ? order.userId : null,
    targetRole: admin ? SenderRole.CUSTOMER : SenderRole.ADMIN,
    orderId: order.id,
    type: 'NEW_MESSAGE',
    title: `New message on ${order.orderNumber}`,
    body: parsed.data.body.slice(0, 180),
    link: admin ? `/dashboard/orders/${order.id}` : `/control-center/orders?selected=${order.id}`,
    emailTo: admin ? order.customerEmail : process.env.ADMIN_NOTIFICATION_EMAIL || null,
  });

  return NextResponse.json({ message }, { status: 201 });
}
