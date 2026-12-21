import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireApiAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await requireApiAdmin();
  if (!session) {
    return NextResponse.json({ error: 'Admin authorization required.' }, { status: 403 });
  }

  const [packages, contents, projects, faqs, testimonials, media, enquiries, settings] =
    await Promise.all([
      prisma.package.findMany({ orderBy: { sortOrder: 'asc' } }),
      prisma.websiteContent.findMany({ orderBy: [{ page: 'asc' }, { sortOrder: 'asc' }] }),
      prisma.project.findMany({ orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }] }),
      prisma.faqItem.findMany({ orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] }),
      prisma.testimonial.findMany({ orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }] }),
      prisma.websiteMedia.findMany({ orderBy: { createdAt: 'desc' } }),
      prisma.contactEnquiry.findMany({ orderBy: { createdAt: 'desc' }, take: 100 }),
      prisma.websiteSettings.findUnique({ where: { key: 'global' } }),
    ]);

  return NextResponse.json({
    packages,
    contents,
    projects,
    faqs,
    testimonials,
    media,
    enquiries,
    settings,
  });
}
