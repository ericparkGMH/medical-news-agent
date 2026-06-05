import { parseRSS, cleanText, toISOString, CrawlResult } from './base';

const FEED_URL = 'https://www.who.int/rss-feeds/news-english.xml';

export async function crawlWHO(): Promise<CrawlResult> {
  try {
    const feed = await parseRSS(FEED_URL);
    const articles = (feed.items || []).slice(0, 20).map((item) => ({
      source: 'WHO',
      title: cleanText(item.title),
      url: item.link || item.guid || '',
      description: cleanText(item.contentSnippet || item.content || item.summary),
      published_at: toISOString(item.pubDate || item.isoDate),
      tags: ['WHO', 'global-health'],
    })).filter((a) => a.title && a.url);

    return { source: 'WHO', articles };
  } catch (error) {
    return {
      source: 'WHO',
      articles: [],
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
