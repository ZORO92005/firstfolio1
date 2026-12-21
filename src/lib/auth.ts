import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import type { UserRole } from '@prisma/client';
import { prisma, isDatabaseConnectionError, isDatabaseUrlConfigured } from '@/lib/prisma';
import { generateOpaqueToken, hashOpaqueToken } from '@/lib/security';

export const SESSION_COOKIE_NAME = process.env.SESSION_COOKIE_NAME || 'ff_session';
const SESSION_TTL_DAYS = Math.max(1, Number(process.env.SESSION_TTL_DAYS || '7'));

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  role: UserRole;
  status: string;
  isSuperAdmin: boolean;
}

export interface ActiveSession {
  sessionId: string;
  user: AuthUser;
  expiresAt: Date;
}

export async function createSession(
  userId: string,
  meta?: { userAgent?: string | null; ipAddress?: string | null }
): Promise<{ token: string; expiresAt: Date }> {
  const token = generateOpaqueToken(32);
  const tokenHash = hashOpaqueToken(token);
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);

  await prisma.session.create({
    data: {
      tokenHash,
      userId,
      expiresAt,
      userAgent: meta?.userAgent?.slice(0, 300) ?? null,
      ipAddress: meta?.ipAddress?.slice(0, 64) ?? null,
    },
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires: expiresAt,
  });

  return { token, expiresAt };
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
}

export async function destroySession(): Promise<void> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (token) {
      const tokenHash = hashOpaqueToken(token);
      await prisma.session.deleteMany({ where: { tokenHash } });
    }
  } catch {
    // Ignore DB errors when clearing cookie
  } finally {
    await clearSessionCookie();
  }
}

export async function getSession(): Promise<ActiveSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token || token.length < 20 || !isDatabaseUrlConfigured()) return null;

  try {
    const tokenHash = hashOpaqueToken(token);
    const session = await prisma.session.findUnique({
      where: { tokenHash },
      include: {
        user: {
          include: {
            adminProfile: true,
          },
        },
      },
    });

    if (!session) return null;
    if (session.expiresAt.getTime() <= Date.now()) {
      await prisma.session.deleteMany({ where: { id: session.id } }).catch(() => {});
      return null;
    }
    if (session.user.status !== 'ACTIVE') {
      return null;
    }

    return {
      sessionId: session.id,
      expiresAt: session.expiresAt,
      user: {
        id: session.user.id,
        email: session.user.email,
        name: session.user.name,
        phone: session.user.phone,
        role: session.user.role,
        status: session.user.status,
        isSuperAdmin: Boolean(session.user.adminProfile?.isSuperAdmin || session.user.role === 'SUPER_ADMIN'),
      },
    };
  } catch (err) {
    if (isDatabaseConnectionError(err)) {
      return null;
    }
    throw err;
  }
}

export function isAdminRole(role: UserRole): boolean {
  return role === 'ADMIN' || role === 'SUPER_ADMIN';
}

export async function requireCustomerSession(): Promise<ActiveSession> {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }
  return session;
}

export async function requireAdminSession(): Promise<ActiveSession> {
  const session = await getSession();
  if (!session || !isAdminRole(session.user.role)) {
    redirect('/control-center/login');
  }
  return session;
}

export async function requireApiUser(): Promise<ActiveSession | null> {
  return getSession();
}

export async function requireApiAdmin(): Promise<ActiveSession | null> {
  const session = await getSession();
  if (!session || !isAdminRole(session.user.role)) return null;
  return session;
}

export async function createPasswordResetToken(userId: string): Promise<{ rawToken: string; expiresAt: Date }> {
  const rawToken = generateOpaqueToken(32);
  const tokenHash = hashOpaqueToken(rawToken);
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  await prisma.passwordResetToken.create({
    data: {
      userId,
      tokenHash,
      expiresAt,
    },
  });

  return { rawToken, expiresAt };
}

export async function consumePasswordResetToken(rawToken: string): Promise<string | null> {
  const tokenHash = hashOpaqueToken(rawToken);
  const record = await prisma.passwordResetToken.findUnique({ where: { tokenHash } });
  if (!record || record.usedAt || record.expiresAt.getTime() <= Date.now()) {
    return null;
  }
  await prisma.passwordResetToken.update({
    where: { id: record.id },
    data: { usedAt: new Date() },
  });
  return record.userId;
}
