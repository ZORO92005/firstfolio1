import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireApiAdmin } from '@/lib/auth';
import { verifyRequestOrigin } from '@/lib/security';
import { deletePrivateFile } from '@/services/storage';

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyRequestOrigin(req)) return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  const session = await requireApiAdmin();
  if (!session) return NextResponse.json({ error: 'Admin authorization required.' }, { status: 403 });

  const { id } = await context.params;
  const media = await prisma.websiteMedia.findUnique({ where: { id } });
  if (!media) return NextResponse.json({ error: 'Media item not found.' }, { status: 404 });

  if (media.fileId) {
    const file = await prisma.uploadedFile.findUnique({ where: { id: media.fileId } });
    if (file) {
      await deletePrivateFile(file.storageKey, file.storageDriver);
      await prisma.uploadedFile.update({ where: { id: file.id }, data: { isDeleted: true } });
    }
  }
  await prisma.websiteMedia.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
