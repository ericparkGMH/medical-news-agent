import { parseRSS, cleanText, toISOString, CrawlResult } from './base';

const FEED_URLS = [
  'https://www.nih.gov/feeds/newsfeed.xml',
  'https://www.niaid.nih.gov/news-events/news-releases/rss',
];

export async function crawlNIH(): Promise<CrawlResult> {
  for (const url of FEED_URLS) {
    try {
      const feed = await parseRSS(url);
      const articles = (feed.items || []).slice(0, 20).map((item) => ({
        source: 'NIH',
        title: cleanText(item.title),
        url: item.link || item.guid || '',
        description: cleanText(item.contentSnippet || item.content || item.summary),
        published_at: toISOString(item.pubDate || item.isoDate),
        tags: ['NIH', 'research'],
      })).filter((a) => a.title && a.url);

      if (articles.length > 0) return { source: 'NIH', articles };
    } catch {
      continue;
    }
  }

  return { source: 'NIH', articles: [], error: 'All NIH feeds failed' };
}
