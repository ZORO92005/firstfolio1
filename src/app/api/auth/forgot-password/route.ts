import { NextRequest, NextResponse } from 'next/server';
import { prisma, isDatabaseConnectionError } from '@/lib/prisma';
import { forgotPasswordSchema } from '@/lib/validations';
import { checkRateLimit, getClientIp, verifyRequestOrigin } from '@/lib/security';
import { createPasswordResetToken } from '@/lib/auth';
import { isEmailConfigured, sendEmail } from '@/services/email';
import { getAppBaseUrl } from '@/lib/utils';

export async function POST(req: NextRequest) {
  if (!verifyRequestOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const ip = getClientIp(req);
  const limit = checkRateLimit(`forgot:${ip}`, 5, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json({ error: 'Too many requests. Try again later.' }, { status: 429 });
  }

  try {
    const body = await req.json().catch(() => null);
    const parsed = forgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase();
    const user = await prisma.user.findUnique({ where: { email }, select: { id: true, email: true } });
    const emailReady = isEmailConfigured();

    if (user && emailReady) {
      const { rawToken } = await createPasswordResetToken(user.id);
      const resetLink = `${getAppBaseUrl()}/reset-password?token=${encodeURIComponent(rawToken)}`;
      await sendEmail({
        to: user.email,
        subject: 'Reset your FirstFolio password',
        text: `Reset your FirstFolio password using this link (expires in 1 hour): ${resetLink}`,
        html: `<div style="font-family:Inter,sans-serif;background:#0a0b14;color:#f8fafc;padding:24px;border-radius:12px;">
          <h2 style="color:#a78bfa;margin:0 0 12px;">Password Reset Request</h2>
          <p style="color:#cbd5e1;">Use the link below within 1 hour to choose a new password for your FirstFolio account:</p>
          <p><a href="${resetLink}" style="display:inline-block;background:#7c3aed;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:600;">Reset Password</a></p>
          <p style="color:#64748b;font-size:12px;">If you did not request this, you can safely ignore this email.</p>
        </div>`,
      });
    }

    // Never leak whether the account exists!
    return NextResponse.json({
      message: emailReady
        ? 'If an account matches that email, a password reset link has been sent.'
        : 'Password reset emails require SMTP configuration. Please contact studio support to reset access.',
      emailConfigured: emailReady,
    });
  } catch (err) {
    if (isDatabaseConnectionError(err)) {
      return NextResponse.json(
        { error: 'Database is not connected yet. Configure DATABASE_URL first.' },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: 'Unable to process request.' }, { status: 500 });
  }
}
