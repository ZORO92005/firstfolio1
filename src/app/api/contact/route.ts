import { NextRequest, NextResponse } from 'next/server';
import { prisma, isDatabaseConnectionError } from '@/lib/prisma';
import { contactEnquirySchema } from '@/lib/validations';
import { checkRateLimit, getClientIp, verifyRequestOrigin } from '@/lib/security';
import { createNotificationAndMaybeEmail } from '@/lib/audit';

export async function POST(req: NextRequest) {
  if (!verifyRequestOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const ip = getClientIp(req);
  const limit = checkRateLimit(`contact:${ip}`, 6, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many enquiries submitted. Please try again shortly.' },
      { status: 429 }
    );
  }

  try {
    const body = await req.json().catch(() => null);
    const parsed = contactEnquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Please complete all required fields.' },
        { status: 400 }
      );
    }

    const enquiry = await prisma.contactEnquiry.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email.toLowerCase(),
        phone: parsed.data.phone || null,
        subject: parsed.data.subject,
        message: parsed.data.message,
      },
    });

    await createNotificationAndMaybeEmail({
      targetRole: 'ADMIN',
      type: 'CONTACT_ENQUIRY',
      title: `New Enquiry: ${parsed.data.subject}`,
      body: `From ${parsed.data.name} (${parsed.data.email}): ${parsed.data.message.slice(0, 180)}`,
      link: '/control-center/cms?tab=enquiries',
      emailTo: process.env.ADMIN_NOTIFICATION_EMAIL || null,
    });

    return NextResponse.json(
      {
        id: enquiry.id,
        message: 'Thank you! Your enquiry has been saved and our studio team will reply shortly.',
      },
      { status: 201 }
    );
  } catch (err) {
    if (isDatabaseConnectionError(err)) {
      return NextResponse.json(
        { error: 'Database is not connected yet. Configure DATABASE_URL to store enquiries.' },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: 'Unable to submit enquiry right now.' }, { status: 500 });
  }
}
