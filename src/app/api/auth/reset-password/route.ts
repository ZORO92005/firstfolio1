import { NextRequest, NextResponse } from 'next/server';
import { prisma, isDatabaseConnectionError } from '@/lib/prisma';
import { resetPasswordSchema } from '@/lib/validations';
import { checkRateLimit, getClientIp, hashPassword, verifyRequestOrigin } from '@/lib/security';
import { consumePasswordResetToken } from '@/lib/auth';
import { recordAuditLog } from '@/lib/audit';

export async function POST(req: NextRequest) {
  if (!verifyRequestOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const ip = getClientIp(req);
  const limit = checkRateLimit(`reset:${ip}`, 10, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 });
  }

  try {
    const body = await req.json().catch(() => null);
    const parsed = resetPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid password reset request.' },
        { status: 400 }
      );
    }

    const userId = await consumePasswordResetToken(parsed.data.token);
    if (!userId) {
      return NextResponse.json(
        { error: 'This reset link is invalid or has expired.' },
        { status: 400 }
      );
    }

    await prisma.$transaction([
      prisma.user.update({
        where: { id: userId },
        data: { passwordHash: hashPassword(parsed.data.password) },
      }),
      // Revoke all existing sessions after password change
      prisma.session.deleteMany({ where: { userId } }),
    ]);

    await recordAuditLog({
      actorUserId: userId,
      action: 'PASSWORD_RESET',
      entityType: 'User',
      entityId: userId,
      ipAddress: ip,
    });

    return NextResponse.json({ message: 'Password updated. You can now sign in with your new password.' });
  } catch (err) {
    if (isDatabaseConnectionError(err)) {
      return NextResponse.json({ error: 'Database is not connected.' }, { status: 503 });
    }
    return NextResponse.json({ error: 'Unable to reset password.' }, { status: 500 });
  }
}
