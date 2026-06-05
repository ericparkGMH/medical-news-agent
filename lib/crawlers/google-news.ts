import { parseRSS, cleanText, toISOString, CrawlResult } from './base';

// Google News Health topic RSS
const FEED_URL =
  'https://news.google.com/rss/topics/CAAqIQgKIhtDQkFTRGdvSUwyMHZNR3QwTlRFU0FtVnVLQUFQAQ?hl=en-US&gl=US&ceid=US:en';

export async function crawlGoogleNews(): Promise<CrawlResult> {
  try {
    const feed = await parseRSS(FEED_URL);
    const articles = (feed.items || []).slice(0, 20).map((item) => {
      // Google News embeds source in title like "Article Title - Publisher"
      const title = cleanText(item.title);
      return {
        source: 'Google News',
        title,
        url: item.link || item.guid || '',
        description: cleanText(item.contentSnippet || item.content || item.summary),
        published_at: toISOString(item.pubDate || item.isoDate),
        tags: ['Google News', 'health'],
      };
    }).filter((a) => a.title && a.url);

    return { source: 'Google News', articles };
  } catch (error) {
    return {
      source: 'Google News',
      articles: [],
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
