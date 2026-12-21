import { NextRequest, NextResponse } from 'next/server';
import { destroySession, getSession } from '@/lib/auth';
import { getClientIp, verifyRequestOrigin } from '@/lib/security';
import { recordAuditLog } from '@/lib/audit';

export async function POST(req: NextRequest) {
  if (!verifyRequestOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const session = await getSession();
  await destroySession();

  if (session) {
    await recordAuditLog({
      actorUserId: session.user.id,
      actorEmail: session.user.email,
      actorRole: session.user.role,
      action: 'LOGOUT',
      entityType: 'User',
      entityId: session.user.id,
      ipAddress: getClientIp(req),
    });
  }

  return NextResponse.json({ ok: true });
}
