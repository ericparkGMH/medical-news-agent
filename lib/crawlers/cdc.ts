import { parseRSS, cleanText, toISOString, CrawlResult } from './base';

const FEED_URLS = [
  'https://tools.cdc.gov/api/v2/resources/media/316422.rss',
  'https://www.cdc.gov/media/dpk/diseases-and-conditions/rss.xml',
];

export async function crawlCDC(): Promise<CrawlResult> {
  for (const url of FEED_URLS) {
    try {
      const feed = await parseRSS(url);
      const articles = (feed.items || []).slice(0, 20).map((item) => ({
        source: 'CDC',
        title: cleanText(item.title),
        url: item.link || item.guid || '',
        description: cleanText(item.contentSnippet || item.content || item.summary),
        published_at: toISOString(item.pubDate || item.isoDate),
        tags: ['CDC', 'disease-control'],
      })).filter((a) => a.title && a.url);

      if (articles.length > 0) return { source: 'CDC', articles };
    } catch {
      continue;
    }
  }

  return { source: 'CDC', articles: [], error: 'All CDC feeds failed' };
}
