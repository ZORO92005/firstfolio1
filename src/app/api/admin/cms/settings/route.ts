import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireApiAdmin } from '@/lib/auth';
import { settingsUpdateSchema } from '@/lib/validations';
import { verifyRequestOrigin } from '@/lib/security';
import { recordAuditLog } from '@/lib/audit';

export async function PATCH(req: NextRequest) {
  if (!verifyRequestOrigin(req)) return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  const session = await requireApiAdmin();
  if (!session) return NextResponse.json({ error: 'Admin authorization required.' }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = settingsUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid settings.' }, { status: 400 });
  }

  const d = parsed.data;
  const settings = await prisma.websiteSettings.upsert({
    where: { key: 'global' },
    update: {
      brandName: d.brandName,
      tagline: d.tagline,
      logoUrl: d.logoUrl || null,
      announcementEnabled: d.announcementEnabled,
      announcementText: d.announcementText,
      announcementLink: d.announcementLink,
      contactEmail: d.contactEmail,
      contactPhone: d.contactPhone || null,
      whatsappNumber: d.whatsappNumber || null,
      address: d.address || null,
      socialLinks: d.socialLinks as Prisma.InputJsonValue,
      seoTitle: d.seoTitle,
      seoDescription: d.seoDescription,
      maintenanceMode: d.maintenanceMode,
      maintenanceMessage: d.maintenanceMessage || null,
    },
    create: {
      key: 'global',
      brandName: d.brandName,
      tagline: d.tagline,
      logoUrl: d.logoUrl || null,
      announcementEnabled: d.announcementEnabled,
      announcementText: d.announcementText,
      announcementLink: d.announcementLink,
      contactEmail: d.contactEmail,
      contactPhone: d.contactPhone || null,
      whatsappNumber: d.whatsappNumber || null,
      address: d.address || null,
      socialLinks: d.socialLinks as Prisma.InputJsonValue,
      seoTitle: d.seoTitle,
      seoDescription: d.seoDescription,
      maintenanceMode: d.maintenanceMode,
      maintenanceMessage: d.maintenanceMessage || null,
    },
  });

  await recordAuditLog({
    actorUserId: session.user.id,
    actorEmail: session.user.email,
    actorRole: session.user.role,
    action: 'SETTINGS_UPDATED',
    entityType: 'WebsiteSettings',
    entityId: settings.id,
  });

  return NextResponse.json({ settings });
}
