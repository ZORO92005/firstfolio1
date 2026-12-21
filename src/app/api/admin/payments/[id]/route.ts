import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { PaymentStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireApiAdmin } from '@/lib/auth';
import { verifyRequestOrigin } from '@/lib/security';
import { recordAuditLog } from '@/lib/audit';

const patchSchema = z.object({
  status: z.enum(['REFUNDED', 'FAILED']),
  reason: z.string().trim().max(500).optional(),
});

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
  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid status update.' }, { status: 400 });
  }

  const updated = await prisma.payment.update({
    where: { id },
    data: {
      status: parsed.data.status as PaymentStatus,
      failureReason: parsed.data.reason || null,
    },
  });

  await recordAuditLog({
    actorUserId: session.user.id,
    actorEmail: session.user.email,
    actorRole: session.user.role,
    action: `ADMIN_PAYMENT_MARKED_${parsed.data.status}`,
    entityType: 'Payment',
    entityId: id,
    metadata: { reason: parsed.data.reason },
  });

  return NextResponse.json({ payment: updated });
}
