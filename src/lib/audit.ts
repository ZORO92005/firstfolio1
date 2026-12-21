import { Prisma, SenderRole, EmailStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { sendEmail, isEmailConfigured } from '@/services/email';

export interface AuditInput {
  actorUserId?: string | null;
  actorEmail?: string | null;
  actorRole?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  metadata?: Record<string, unknown>;
}

export async function recordAuditLog(input: AuditInput): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        actorUserId: input.actorUserId ?? null,
        actorEmail: input.actorEmail ?? null,
        actorRole: input.actorRole ?? null,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId ?? null,
        ipAddress: input.ipAddress?.slice(0, 64) ?? null,
        userAgent: input.userAgent?.slice(0, 300) ?? null,
        metadata: (input.metadata ?? {}) as Prisma.InputJsonValue,
      },
    });
  } catch (err) {
    console.error('[AuditLog] Failed to write audit entry:', err);
  }
}

export async function createNotificationAndMaybeEmail(params: {
  userId?: string | null;
  targetRole: SenderRole;
  orderId?: string | null;
  type: string;
  title: string;
  body: string;
  link?: string | null;
  emailTo?: string | null;
  emailHtml?: string;
}): Promise<void> {
  let emailStatus: EmailStatus = EmailStatus.NOT_SENT;

  if (params.emailTo) {
    if (!isEmailConfigured()) {
      emailStatus = EmailStatus.NOT_CONFIGURED;
    } else {
      const result = await sendEmail({
        to: params.emailTo,
        subject: params.title,
        text: params.body,
        html:
          params.emailHtml ||
          `<div style="font-family:Inter,system-ui,sans-serif;background:#0a0b14;color:#f8fafc;padding:24px;border-radius:12px;">
            <h2 style="margin:0 0 12px;color:#a78bfa;">${escapeHtml(params.title)}</h2>
            <p style="margin:0 0 16px;color:#cbd5e1;line-height:1.6;">${escapeHtml(params.body)}</p>
            ${
              params.link
                ? `<p style="margin:0;"><a href="${escapeHtml(params.link)}" style="display:inline-block;padding:10px 18px;border-radius:8px;background:#7c3aed;color:#ffffff;text-decoration:none;font-weight:600;">Open FirstFolio</a></p>`
                : ''
            }
          </div>`,
      });
      emailStatus = result.status === 'SENT' ? EmailStatus.SENT : EmailStatus.FAILED;
    }
  }

  try {
    await prisma.notification.create({
      data: {
        userId: params.userId ?? null,
        targetRole: params.targetRole,
        orderId: params.orderId ?? null,
        type: params.type,
        title: params.title,
        body: params.body,
        link: params.link ?? null,
        channel: params.emailTo ? 'EMAIL' : 'IN_APP',
        emailStatus,
      },
    });
  } catch (err) {
    console.error('[Notification] Failed to persist notification:', err);
  }
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
