import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { StorageDriver, FileCategory } from '@prisma/client';
import { sanitizeFilename } from '@/lib/security';

export interface StoredObjectResult {
  storageKey: string;
  storageDriver: StorageDriver;
  mimeType: string;
  sizeBytes: number;
  sha256Checksum: string;
  originalName: string;
}

const MAX_SIZE_BYTES = Math.max(1, Number(process.env.UPLOAD_MAX_SIZE_MB || '10')) * 1024 * 1024;
const SOURCE_ZIP_MAX_BYTES = 50 * 1024 * 1024;

const ALLOWED_BY_CATEGORY: Record<FileCategory, string[]> = {
  RESUME: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  PROFILE_PHOTO: ['image/png', 'image/jpeg', 'image/webp'],
  PROJECT_SCREENSHOT: ['image/png', 'image/jpeg', 'image/webp'],
  LOGO: ['image/png', 'image/jpeg', 'image/webp'],
  REFERENCE: ['image/png', 'image/jpeg', 'image/webp', 'application/pdf'],
  DOCUMENT: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'],
  PAYMENT_EVIDENCE: ['image/png', 'image/jpeg', 'image/webp', 'application/pdf'],
  SOURCE_CODE: ['application/zip', 'application/x-zip-compressed'],
  CMS_MEDIA: ['image/png', 'image/jpeg', 'image/webp', 'video/mp4', 'video/webm'],
};

const EXT_TO_MIME: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.txt': 'text/plain',
  '.zip': 'application/zip',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};

function verifyMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 4) return mimeType === 'text/plain';

  switch (mimeType) {
    case 'application/pdf':
      return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
    case 'image/png':
      return (
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47
      );
    case 'image/jpeg':
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    case 'image/webp':
      return (
        buffer.length >= 12 &&
        buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buffer.subarray(8, 12).toString('ascii') === 'WEBP'
      );
    case 'application/zip':
    case 'application/x-zip-compressed':
    case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
      return buffer[0] === 0x50 && buffer[1] === 0x4b && (buffer[2] === 0x03 || buffer[2] === 0x05 || buffer[2] === 0x07);
    case 'application/msword':
      return buffer[0] === 0xd0 && buffer[1] === 0xcf && buffer[2] === 0x11 && buffer[3] === 0xe0;
    case 'video/mp4':
      return buffer.length >= 12 && buffer.subarray(4, 8).toString('ascii') === 'ftyp';
    case 'video/webm':
      return buffer[0] === 0x1a && buffer[1] === 0x45 && buffer[2] === 0xdf && buffer[3] === 0xa3;
    case 'text/plain': {
      // Reject binary NUL bytes inside text files
      const sample = buffer.subarray(0, Math.min(buffer.length, 4096));
      for (let i = 0; i < sample.length; i++) {
        if (sample[i] === 0x00) return false;
      }
      return true;
    }
    default:
      return false;
  }
}

export function isS3Configured(): boolean {
  return (
    (process.env.STORAGE_DRIVER || 'local').toLowerCase() === 's3' &&
    Boolean(process.env.S3_BUCKET && process.env.S3_ACCESS_KEY_ID && process.env.S3_SECRET_ACCESS_KEY)
  );
}

function getS3Client(): S3Client {
  return new S3Client({
    region: process.env.S3_REGION || 'auto',
    endpoint: process.env.S3_ENDPOINT || undefined,
    forcePathStyle: process.env.S3_FORCE_PATH_STYLE === 'true',
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
    },
  });
}

function resolveLocalPath(storageKey: string): string {
  const localDir = process.env.STORAGE_LOCAL_DIR || './private-uploads';
  const baseDir = path.resolve(/*turbopackIgnore: true*/ process.cwd(), localDir);
  const resolved = path.resolve(/*turbopackIgnore: true*/ baseDir, storageKey);
  if (!resolved.startsWith(baseDir + path.sep)) {
    throw new Error('Invalid storage path.');
  }
  return resolved;
}

export function validateUpload(
  file: { name: string; type: string; size: number },
  buffer: Buffer,
  category: FileCategory
): { mimeType: string; safeName: string } {
  const maxBytes = category === 'SOURCE_CODE' ? SOURCE_ZIP_MAX_BYTES : MAX_SIZE_BYTES;
  if (file.size <= 0 || buffer.length === 0) {
    throw new Error('File is empty.');
  }
  if (buffer.length > maxBytes) {
    throw new Error(`File exceeds the maximum allowed size of ${Math.round(maxBytes / (1024 * 1024))} MB.`);
  }

  const safeName = sanitizeFilename(file.name);
  const ext = path.extname(safeName).toLowerCase();
  const inferredMime = EXT_TO_MIME[ext];
  const declaredMime = (file.type || '').toLowerCase().trim();

  if (!inferredMime) {
    throw new Error(`Unsupported file extension (${ext || 'none'}).`);
  }

  const allowed = ALLOWED_BY_CATEGORY[category] || [];
  if (!allowed.includes(inferredMime)) {
    throw new Error(`This file type (${ext}) is not allowed for ${category.toLowerCase().replace(/_/g, ' ')}.`);
  }

  if (declaredMime && declaredMime !== 'application/octet-stream' && !allowed.includes(declaredMime)) {
    throw new Error('File MIME type does not match allowed types.');
  }

  if (!verifyMagicBytes(buffer, inferredMime)) {
    throw new Error('File contents do not match the declared file format.');
  }

  return { mimeType: inferredMime, safeName };
}

export async function storePrivateFile(params: {
  buffer: Buffer;
  originalName: string;
  declaredMimeType: string;
  category: FileCategory;
  isPublic?: boolean;
}): Promise<StoredObjectResult> {
  const { mimeType, safeName } = validateUpload(
    { name: params.originalName, type: params.declaredMimeType, size: params.buffer.length },
    params.buffer,
    params.category
  );

  const ext = path.extname(safeName).toLowerCase();
  const sha256Checksum = crypto.createHash('sha256').update(params.buffer).digest('hex');
  const folder = params.category.toLowerCase().replace(/_/g, '-');
  const storageKey = `${folder}/${new Date().getUTCFullYear()}/${crypto.randomUUID()}${ext}`;

  if (isS3Configured()) {
    const client = getS3Client();
    await client.send(
      new PutObjectCommand({
        Bucket: process.env.S3_BUCKET!,
        Key: storageKey,
        Body: params.buffer,
        ContentType: mimeType,
        ServerSideEncryption: 'AES256',
      })
    );
    return {
      storageKey,
      storageDriver: StorageDriver.S3,
      mimeType,
      sizeBytes: params.buffer.length,
      sha256Checksum,
      originalName: safeName,
    };
  }

  const fullPath = resolveLocalPath(storageKey);
  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.writeFile(fullPath, params.buffer);

  return {
    storageKey,
    storageDriver: StorageDriver.LOCAL,
    mimeType,
    sizeBytes: params.buffer.length,
    sha256Checksum,
    originalName: safeName,
  };
}

export async function readPrivateFile(
  storageKey: string,
  driver: StorageDriver
): Promise<Buffer> {
  if (driver === StorageDriver.S3) {
    const client = getS3Client();
    const res = await client.send(
      new GetObjectCommand({
        Bucket: process.env.S3_BUCKET!,
        Key: storageKey,
      })
    );
    if (!res.Body) throw new Error('File stream unavailable.');
    const chunks: Uint8Array[] = [];
    for await (const chunk of res.Body as AsyncIterable<Uint8Array>) {
      chunks.push(chunk);
    }
    return Buffer.concat(chunks);
  }

  const fullPath = resolveLocalPath(storageKey);
  return fs.readFile(fullPath);
}

export async function deletePrivateFile(
  storageKey: string,
  driver: StorageDriver
): Promise<void> {
  if (driver === StorageDriver.S3) {
    const client = getS3Client();
    await client.send(
      new DeleteObjectCommand({
        Bucket: process.env.S3_BUCKET!,
        Key: storageKey,
      })
    );
    return;
  }

  const fullPath = resolveLocalPath(storageKey);
  await fs.unlink(fullPath).catch(() => {});
}

export function getStorageStatusLabel(): string {
  return isS3Configured()
    ? `S3-Compatible Storage (${process.env.S3_BUCKET})`
    : 'Local Private Storage (outside public/)';
}
