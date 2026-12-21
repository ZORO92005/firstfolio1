import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireApiAdmin } from '@/lib/auth';
import { projectUpsertSchema } from '@/lib/validations';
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
  const parsed = projectUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid project data.' }, { status: 400 });
  }

  const { id, ...fields } = parsed.data;
  const project = id
    ? await prisma.project.update({ where: { id }, data: { ...fields, imageUrl: fields.imageUrl || null } })
    : await prisma.project.create({ data: { ...fields, imageUrl: fields.imageUrl || null } });

  await recordAuditLog({
    actorUserId: session.user.id,
    actorEmail: session.user.email,
    actorRole: session.user.role,
    action: id ? 'CMS_PROJECT_UPDATED' : 'CMS_PROJECT_CREATED',
    entityType: 'Project',
    entityId: project.id,
  });

  return NextResponse.json({ project });
}
