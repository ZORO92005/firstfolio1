import { NextRequest, NextResponse } from 'next/server';
import { FileCategory } from '@prisma/client';
import { prisma, isDatabaseConnectionError } from '@/lib/prisma';
import { getSession, isAdminRole } from '@/lib/auth';
import { checkRateLimit, getClientIp, verifyRequestOrigin } from '@/lib/security';
import { storePrivateFile } from '@/services/storage';

const ADMIN_ONLY_CATEGORIES: FileCategory[] = ['SOURCE_CODE', 'CMS_MEDIA', 'PAYMENT_EVIDENCE'];
const ALLOWED_CATEGORIES: FileCategory[] = [
  'RESUME',
  'PROFILE_PHOTO',
  'PROJECT_SCREENSHOT',
  'LOGO',
  'REFERENCE',
  'DOCUMENT',
  'PAYMENT_EVIDENCE',
  'SOURCE_CODE',
  'CMS_MEDIA',
];

export async function POST(req: NextRequest) {
  if (!verifyRequestOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const ip = getClientIp(req);
  const limit = checkRateLimit(`upload:${ip}`, 25, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json({ error: 'Upload rate limit exceeded. Try again shortly.' }, { status: 429 });
  }

  try {
    const session = await getSession();
    const formData = await req.formData();
    const file = formData.get('file');
    const categoryRaw = String(formData.get('category') || 'DOCUMENT').toUpperCase();
    const orderIdRaw = formData.get('orderId');
    const orderId = typeof orderIdRaw === 'string' && orderIdRaw.trim() ? orderIdRaw.trim() : null;

    if (!ALLOWED_CATEGORIES.includes(categoryRaw as FileCategory)) {
      return NextResponse.json({ error: 'Invalid upload category.' }, { status: 400 });
    }
    const category = categoryRaw as FileCategory;

    if (ADMIN_ONLY_CATEGORIES.includes(category) && (!session || !isAdminRole(session.user.role))) {
      return NextResponse.json({ error: 'Admin authorization required for this file category.' }, { status: 403 });
    }

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No file attached.' }, { status: 400 });
    }

    if (orderId) {
      if (!session) {
        return NextResponse.json({ error: 'Authentication required to attach files to an existing order.' }, { status: 401 });
      }
      const order = await prisma.order.findUnique({ where: { id: orderId }, select: { userId: true } });
      if (!order) {
        return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
      }
      if (order.userId !== session.user.id && !isAdminRole(session.user.role)) {
        return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
      }
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const isPublic = category === 'CMS_MEDIA' && Boolean(session && isAdminRole(session.user.role));

    const stored = await storePrivateFile({
      buffer,
      originalName: file.name,
      declaredMimeType: file.type,
      category,
      isPublic,
    });

    const record = await prisma.uploadedFile.create({
      data: {
        ownerUserId: session?.user.id ?? null,
        orderId,
        category,
        originalName: stored.originalName,
        storageKey: stored.storageKey,
        storageDriver: stored.storageDriver,
        mimeType: stored.mimeType,
        sizeBytes: stored.sizeBytes,
        sha256Checksum: stored.sha256Checksum,
        isPublic,
      },
      select: {
        id: true,
        originalName: true,
        category: true,
        mimeType: true,
        sizeBytes: true,
        isPublic: true,
        createdAt: true,
      },
    });

    if (category === 'CMS_MEDIA' && session && isAdminRole(session.user.role)) {
      const title = String(formData.get('title') || stored.originalName).slice(0, 140);
      await prisma.websiteMedia.create({
        data: {
          key: `media-${record.id}`,
          title,
          altText: String(formData.get('altText') || title).slice(0, 200),
          url: `/api/files/${record.id}`,
          mimeType: record.mimeType,
          fileId: record.id,
          category: String(formData.get('mediaCategory') || 'general').slice(0, 40),
        },
      });
    }

    return NextResponse.json(
      { file: { ...record, url: `/api/files/${record.id}` } },
      { status: 201 }
    );
  } catch (err) {
    if (isDatabaseConnectionError(err)) {
      return NextResponse.json({ error: 'Database is not connected yet.' }, { status: 503 });
    }
    const msg = err instanceof Error ? err.message : 'File upload failed.';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
