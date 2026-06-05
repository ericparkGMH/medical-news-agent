import { NextRequest, NextResponse } from 'next/server';
import { runAllCrawlers, runCrawler, CRAWLERS, SourceKey } from '@/lib/crawlers';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const source = body.source as SourceKey | undefined;

  if (source) {
    if (!(source in CRAWLERS)) {
      return NextResponse.json({ error: `Unknown source: ${source}` }, { status: 400 });
    }
    const result = await runCrawler(source);
    return NextResponse.json({ results: [result] });
  }

  const results = await runAllCrawlers();
  const totalFound = results.reduce((s, r) => s + r.found, 0);
  const totalSaved = results.reduce((s, r) => s + r.saved, 0);

  return NextResponse.json({ results, totalFound, totalSaved });
}
