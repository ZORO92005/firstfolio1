import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession, isAdminRole } from '@/lib/auth';
import { readPrivateFile } from '@/services/storage';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const record = await prisma.uploadedFile.findUnique({
    where: { id },
    include: {
      order: {
        select: { id: true, userId: true, sourceCodeUnlocked: true },
      },
    },
  });

  if (!record || record.isDeleted) {
    return NextResponse.json({ error: 'File not found.' }, { status: 404 });
  }

  // Only explicitly public CMS media may be fetched without authentication
  if (!record.isPublic) {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const admin = isAdminRole(session.user.role);
    const ownsRecord =
      record.ownerUserId === session.user.id ||
      (record.order && record.order.userId === session.user.id);

    if (!admin && !ownsRecord) {
      return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
    }

    // Strict business rule: Source code ZIP requires verified full payment or explicit admin unlock
    if (record.category === 'SOURCE_CODE' && !admin) {
      if (!record.order || !record.order.sourceCodeUnlocked) {
        return NextResponse.json(
          { error: 'Source code download is locked until full payment requirements are fulfilled.' },
          { status: 403 }
        );
      }
    }
  }

  try {
    const buffer = await readPrivateFile(record.storageKey, record.storageDriver);
    const isInlineSafe =
      record.isPublic &&
      (record.mimeType.startsWith('image/') || record.mimeType.startsWith('video/'));

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        'Content-Type': record.mimeType,
        'Content-Length': String(buffer.length),
        'Content-Disposition': `${isInlineSafe ? 'inline' : 'attachment'}; filename="${record.originalName}"`,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': record.isPublic
          ? 'public, max-age=86400, stale-while-revalidate=604800'
          : 'private, no-store',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Stored file could not be retrieved.' }, { status: 404 });
  }
}
