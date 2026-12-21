import { NextRequest, NextResponse } from 'next/server';
import { prisma, isDatabaseConnectionError } from '@/lib/prisma';
import { loginSchema } from '@/lib/validations';
import { checkRateLimit, getClientIp, verifyPassword, verifyRequestOrigin } from '@/lib/security';
import { createSession } from '@/lib/auth';
import { recordAuditLog } from '@/lib/audit';

export async function POST(req: NextRequest) {
  if (!verifyRequestOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const ip = getClientIp(req);
  const limit = checkRateLimit(`login:${ip}`, 15, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many login attempts. Please wait 15 minutes and try again.' },
      { status: 429 }
    );
  }

  try {
    const body = await req.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid credentials.' },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        passwordHash: true,
      },
    });

    if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
      await recordAuditLog({
        actorEmail: email,
        action: 'LOGIN_FAILED',
        entityType: 'User',
        ipAddress: ip,
        userAgent: req.headers.get('user-agent'),
      });
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    if (user.status !== 'ACTIVE') {
      return NextResponse.json(
        { error: 'This account has been suspended. Please contact studio support.' },
        { status: 403 }
      );
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    await createSession(user.id, {
      userAgent: req.headers.get('user-agent'),
      ipAddress: ip,
    });

    await recordAuditLog({
      actorUserId: user.id,
      actorEmail: user.email,
      actorRole: user.role,
      action: 'LOGIN_SUCCESS',
      entityType: 'User',
      entityId: user.id,
      ipAddress: ip,
      userAgent: req.headers.get('user-agent'),
    });

    return NextResponse.json({
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
    });
  } catch (err) {
    if (isDatabaseConnectionError(err)) {
      return NextResponse.json(
        { error: 'Database is not connected yet. Configure DATABASE_URL to sign in.' },
        { status: 503 }
      );
    }
    console.error('[Login] Error:', err);
    return NextResponse.json({ error: 'Unable to sign in right now.' }, { status: 500 });
  }
}
