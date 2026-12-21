import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireApiAdmin } from '@/lib/auth';
import { packageUpdateSchema } from '@/lib/validations';
import { verifyRequestOrigin } from '@/lib/security';
import { recordAuditLog } from '@/lib/audit';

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
  const parsed = packageUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid package payload.' }, { status: 400 });
  }

  const d = parsed.data;
  const pkg = await prisma.package.update({
    where: { id },
    data: {
      name: d.name,
      tagline: d.tagline,
      description: d.description,
      pricePaise: d.isCustomQuote || d.priceRupees === null ? null : Math.round(d.priceRupees * 100),
      isCustomQuote: d.isCustomQuote,
      deliveryDaysMin: d.deliveryDaysMin,
      deliveryDaysMax: d.deliveryDaysMax,
      revisionLimit: d.revisionLimit,
      badge: d.badge || null,
      isFeatured: d.isFeatured,
      isActive: d.isActive,
      sortOrder: d.sortOrder,
      features: d.features as Prisma.InputJsonValue,
      exclusions: d.exclusions as Prisma.InputJsonValue,
    },
  });

  await recordAuditLog({
    actorUserId: session.user.id,
    actorEmail: session.user.email,
    actorRole: session.user.role,
    action: 'CMS_PACKAGE_UPDATED',
    entityType: 'Package',
    entityId: pkg.id,
    metadata: { pricePaise: pkg.pricePaise, isActive: pkg.isActive },
  });

  return NextResponse.json({ package: pkg });
}
