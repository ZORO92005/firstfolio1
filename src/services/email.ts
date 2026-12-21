import nodemailer from 'nodemailer';

export interface EmailSendResult {
  sent: boolean;
  status: 'SENT' | 'NOT_CONFIGURED' | 'FAILED';
  error?: string;
}

export function isEmailConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS &&
      process.env.EMAIL_FROM
  );
}

export async function sendEmail(params: {
  to: string;
  subject: string;
  text: string;
  html?: string;
}): Promise<EmailSendResult> {
  if (!isEmailConfigured()) {
    return { sent: false, status: 'NOT_CONFIGURED' };
  }

  try {
    const port = Number(process.env.SMTP_PORT || '587');
    const secure = process.env.SMTP_SECURE === 'true' || port === 465;

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: params.to,
      subject: params.subject,
      text: params.text,
      html: params.html,
    });

    return { sent: true, status: 'SENT' };
  } catch (err) {
    console.error('[Email] Failed to send email:', err);
    return {
      sent: false,
      status: 'FAILED',
      error: err instanceof Error ? err.message : 'SMTP error',
    };
  }
}
