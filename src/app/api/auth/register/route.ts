import { NextRequest, NextResponse } from 'next/server';
import { UserRole, UserStatus } from '@prisma/client';
import { prisma, isDatabaseConnectionError } from '@/lib/prisma';
import { registerSchema } from '@/lib/validations';
import { checkRateLimit, getClientIp, hashPassword, verifyRequestOrigin } from '@/lib/security';
import { createSession } from '@/lib/auth';
import { recordAuditLog } from '@/lib/audit';

export async function POST(req: NextRequest) {
  if (!verifyRequestOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const ip = getClientIp(req);
  const limit = checkRateLimit(`register:${ip}`, 10, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many registration attempts. Please try again later.' },
      { status: 429 }
    );
  }

  try {
    const body = await req.json().catch(() => null);
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid registration details.' },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: 'An account with this email already exists. Please sign in instead.' },
        { status: 409 }
      );
    }

    const passwordHash = hashPassword(parsed.data.password);
    const user = await prisma.user.create({
      data: {
        email,
        name: parsed.data.name,
        phone: parsed.data.phone || null,
        passwordHash,
        role: UserRole.CUSTOMER,
        status: UserStatus.ACTIVE,
        customerProfile: {
          create: {},
        },
      },
      select: { id: true, email: true, name: true, role: true },
    });

    // Attach any prior guest orders matching this verified email? NO — safer not to auto-claim
    // unverified guest orders before email verification to prevent account pre-hijacking.

    await createSession(user.id, {
      userAgent: req.headers.get('user-agent'),
      ipAddress: ip,
    });

    await recordAuditLog({
      actorUserId: user.id,
      actorEmail: user.email,
      actorRole: user.role,
      action: 'CUSTOMER_REGISTERED',
      entityType: 'User',
      entityId: user.id,
      ipAddress: ip,
      userAgent: req.headers.get('user-agent'),
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch (err) {
    if (isDatabaseConnectionError(err)) {
      return NextResponse.json(
        { error: 'Database is not connected yet. Configure DATABASE_URL to enable accounts.' },
        { status: 503 }
      );
    }
    console.error('[Register] Error:', err);
    return NextResponse.json({ error: 'Unable to create account right now.' }, { status: 500 });
  }
}
