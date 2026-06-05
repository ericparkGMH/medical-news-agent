import { NextRequest, NextResponse } from 'next/server';
import { runAllCrawlers } from '@/lib/crawlers';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function GET(req: NextRequest) {
  // Verify cron secret to prevent unauthorized calls
  const authHeader = req.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const results = await runAllCrawlers();
  const totalSaved = results.reduce((s, r) => s + r.saved, 0);

  return NextResponse.json({
    ok: true,
    timestamp: new Date().toISOString(),
    results,
    totalSaved,
  });
}
