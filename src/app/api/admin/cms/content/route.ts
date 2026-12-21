import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireApiAdmin } from '@/lib/auth';
import { contentUpsertSchema } from '@/lib/validations';
import { verifyRequestOrigin } from '@/lib/security';
import { recordAuditLog } from '@/lib/audit';

export async function POST(req: NextRequest) {
  if (!verifyRequestOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }
  const session = await requireApiAdmin();
  if (!session) {
    return NextResponse.json({ error: 'Admin authorization required.' }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = contentUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid CMS content.' }, { status: 400 });
  }

  const d = parsed.data;
  const content = await prisma.websiteContent.upsert({
    where: { page_sectionKey: { page: d.page, sectionKey: d.sectionKey } },
    update: {
      title: d.title ?? null,
      subtitle: d.subtitle ?? null,
      body: d.body ?? null,
      data: d.data as Prisma.InputJsonValue,
      status: d.status,
      sortOrder: d.sortOrder,
      updatedByAdminId: session.user.id,
    },
    create: {
      page: d.page,
      sectionKey: d.sectionKey,
      title: d.title ?? null,
      subtitle: d.subtitle ?? null,
      body: d.body ?? null,
      data: d.data as Prisma.InputJsonValue,
      status: d.status,
      sortOrder: d.sortOrder,
      updatedByAdminId: session.user.id,
    },
  });

  await recordAuditLog({
    actorUserId: session.user.id,
    actorEmail: session.user.email,
    actorRole: session.user.role,
    action: 'CMS_CONTENT_SAVED',
    entityType: 'WebsiteContent',
    entityId: content.id,
    metadata: { page: d.page, sectionKey: d.sectionKey, status: d.status },
  });

  return NextResponse.json({ content });
}
