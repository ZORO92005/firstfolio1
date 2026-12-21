import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireApiAdmin } from '@/lib/auth';
import { verifyRequestOrigin } from '@/lib/security';
import { recordAuditLog } from '@/lib/audit';

const updateCustomerSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().max(24).nullable().optional(),
  status: z.enum(['ACTIVE', 'SUSPENDED']).optional(),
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
  const target = await prisma.user.findUnique({ where: { id }, select: { id: true, role: true } });
  if (!target || target.role !== 'CUSTOMER') {
    return NextResponse.json({ error: 'Customer not found.' }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  const parsed = updateCustomerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid customer update payload.' }, { status: 400 });
  }

  const updated = await prisma.user.update({
    where: { id },
    data: parsed.data,
    select: { id: true, name: true, email: true, phone: true, status: true },
  });

  if (parsed.data.status === 'SUSPENDED') {
    await prisma.session.deleteMany({ where: { userId: id } });
  }

  await recordAuditLog({
    actorUserId: session.user.id,
    actorEmail: session.user.email,
    actorRole: session.user.role,
    action: 'ADMIN_CUSTOMER_UPDATED',
    entityType: 'User',
    entityId: id,
    metadata: parsed.data,
  });

  return NextResponse.json({ customer: updated });
}
