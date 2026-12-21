import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireApiAdmin } from '@/lib/auth';
import { faqUpsertSchema } from '@/lib/validations';
import { verifyRequestOrigin } from '@/lib/security';

export async function POST(req: NextRequest) {
  if (!verifyRequestOrigin(req)) return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  const session = await requireApiAdmin();
  if (!session) return NextResponse.json({ error: 'Admin authorization required.' }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = faqUpsertSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid FAQ details.' }, { status: 400 });

  const { id, ...fields } = parsed.data;
  const faq = id
    ? await prisma.faqItem.update({ where: { id }, data: fields })
    : await prisma.faqItem.create({ data: fields });

  return NextResponse.json({ faq });
}
