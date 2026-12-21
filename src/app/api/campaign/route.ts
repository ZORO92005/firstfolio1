import { NextResponse } from 'next/server';
import { getSafeLaunchCampaign } from '@/services/cms';

export const dynamic = 'force-dynamic';

export async function GET() {
  const campaign = await getSafeLaunchCampaign();
  return NextResponse.json({ campaign });
}
