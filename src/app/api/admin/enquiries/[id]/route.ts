import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireApiAdmin } from '@/lib/auth';
import { verifyRequestOrigin } from '@/lib/security';

const enquiryPatchSchema = z.object({
  status: z.enum(['NEW', 'REPLIED', 'ARCHIVED']),
  adminNotes: z.string().trim().max(2000).optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyRequestOrigin(req)) return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  const session = await requireApiAdmin();
  if (!session) return NextResponse.json({ error: 'Admin authorization required.' }, { status: 403 });

  const { id } = await context.params;
  const body = await req.json().catch(() => null);
  const parsed = enquiryPatchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid enquiry update.' }, { status: 400 });

  const enquiry = await prisma.contactEnquiry.update({
    where: { id },
    data: parsed.data,
  });

  return NextResponse.json({ enquiry });
}
