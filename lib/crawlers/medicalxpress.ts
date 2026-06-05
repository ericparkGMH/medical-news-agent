import { parseRSS, cleanText, toISOString, CrawlResult } from './base';

const FEED_URLS = [
  'https://medicalxpress.com/rss-feed/',
  'https://medicalxpress.com/rss-feed/health-news/',
];

export async function crawlMedicalXpress(): Promise<CrawlResult> {
  for (const url of FEED_URLS) {
    try {
      const feed = await parseRSS(url);
      const articles = (feed.items || []).slice(0, 20).map((item) => ({
        source: 'MedicalXpress',
        title: cleanText(item.title),
        url: item.link || item.guid || '',
        description: cleanText(item.contentSnippet || item.content || item.summary),
        published_at: toISOString(item.pubDate || item.isoDate),
        tags: ['MedicalXpress', 'medical-news'],
      })).filter((a) => a.title && a.url);

      if (articles.length > 0) return { source: 'MedicalXpress', articles };
    } catch {
      continue;
    }
  }

  return { source: 'MedicalXpress', articles: [], error: 'MedicalXpress feed failed' };
}
