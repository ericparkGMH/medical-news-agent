import { parseRSS, cleanText, toISOString, CrawlResult } from './base';

// Reuters health news via Google News RSS search
const FEED_URL =
  'https://news.google.com/rss/search?q=reuters+health+medicine+disease&hl=en-US&gl=US&ceid=US:en';

export async function crawlReuters(): Promise<CrawlResult> {
  try {
    const feed = await parseRSS(FEED_URL);
    const articles = (feed.items || [])
      .filter((item) => {
        const title = (item.title || '').toLowerCase();
        const src = ((item as Record<string, unknown>)['dc:source'] as string || item.creator || '').toLowerCase();
        return src.includes('reuters') || title.includes('reuters');
      })
      .slice(0, 15)
      .map((item) => ({
        source: 'Reuters',
        title: cleanText(item.title)
          .replace(/\s*-\s*Reuters\s*$/i, '')
          .trim(),
        url: item.link || item.guid || '',
        description: cleanText(item.contentSnippet || item.content || item.summary),
        published_at: toISOString(item.pubDate || item.isoDate),
        tags: ['Reuters', 'health-news'],
      }))
      .filter((a) => a.title && a.url);

    return { source: 'Reuters', articles };
  } catch (error) {
    return {
      source: 'Reuters',
      articles: [],
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
