import Parser from 'rss-parser';
import { NewArticle } from '../supabase';

export interface CrawlResult {
  source: string;
  articles: NewArticle[];
  error?: string;
}

const parser = new Parser({
  timeout: 15000,
  headers: {
    'User-Agent':
      'Mozilla/5.0 (compatible; MedicalNewsBot/1.0; +https://medical-news-agent.vercel.app)',
    Accept: 'application/rss+xml, application/xml, text/xml, */*',
  },
});

export async function parseRSS(url: string): Promise<Parser.Output<Parser.Item>> {
  return parser.parseURL(url);
}

export function cleanText(text: string | undefined): string {
  if (!text) return '';
  return text
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function toISOString(date: string | Date | undefined): string | undefined {
  if (!date) return undefined;
  try {
    return new Date(date).toISOString();
  } catch {
    return undefined;
  }
}

export type { NewArticle };
