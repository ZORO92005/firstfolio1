import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireApiAdmin } from '@/lib/auth';
import { campaignUpdateSchema } from '@/lib/validations';
import { verifyRequestOrigin } from '@/lib/security';
import { recordAuditLog } from '@/lib/audit';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await requireApiAdmin();
  if (!session) {
    return NextResponse.json({ error: 'Admin authorization required.' }, { status: 403 });
  }

  const campaign = await prisma.campaign.findUnique({
    where: { slug: 'launch-299' },
    include: {
      bookings: {
        orderBy: { bookingNumber: 'desc' },
        include: {
          order: { select: { orderNumber: true, customerName: true, customerEmail: true, status: true } },
          payment: { select: { amountPaise: true, provider: true, verifiedAt: true } },
        },
      },
    },
  });

  return NextResponse.json({ campaign });
}

export async function PATCH(req: NextRequest) {
  if (!verifyRequestOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const session = await requireApiAdmin();
  if (!session) {
    return NextResponse.json({ error: 'Admin authorization required.' }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = campaignUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid campaign update.' },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const updated = await prisma.campaign.update({
    where: { slug: 'launch-299' },
    data: {
      name: d.name,
      headline: d.headline,
      description: d.description,
      launchPricePaise: Math.round(d.launchPriceRupees * 100),
      advancePaise: Math.round(d.advanceRupees * 100),
      finalPaise: Math.round(d.finalRupees * 100),
      maxBookings: d.maxBookings,
      isActive: d.isActive,
      startsAt: d.startsAt ? new Date(d.startsAt) : null,
      endsAt: d.endsAt ? new Date(d.endsAt) : null,
      eligiblePackageIds: d.eligiblePackageIds,
      includedFeatures: d.includedFeatures as Prisma.InputJsonValue,
      excludedFeatures: d.excludedFeatures as Prisma.InputJsonValue,
      terms: d.terms as Prisma.InputJsonValue,
    },
  });

  await recordAuditLog({
    actorUserId: session.user.id,
    actorEmail: session.user.email,
    actorRole: session.user.role,
    action: 'ADMIN_CAMPAIGN_UPDATED',
    entityType: 'Campaign',
    entityId: updated.id,
    metadata: { maxBookings: d.maxBookings, isActive: d.isActive, launchPricePaise: updated.launchPricePaise },
  });

  return NextResponse.json({ campaign: updated });
}
