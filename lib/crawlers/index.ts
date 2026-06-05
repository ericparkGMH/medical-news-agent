import { getServiceClient, NewArticle } from '../supabase';
import { summarizeBatch } from '../openrouter';
import { crawlWHO } from './who';
import { crawlCDC } from './cdc';
import { crawlNIH } from './nih';
import { crawlPubMed } from './pubmed';
import { crawlMedicalXpress } from './medicalxpress';
import { crawlGoogleNews } from './google-news';
import { crawlReuters } from './reuters';

export interface CrawlSummary {
  source: string;
  found: number;
  saved: number;
  error?: string;
}

export const CRAWLERS = {
  WHO: crawlWHO,
  CDC: crawlCDC,
  NIH: crawlNIH,
  PubMed: crawlPubMed,
  MedicalXpress: crawlMedicalXpress,
  'Google News': crawlGoogleNews,
  Reuters: crawlReuters,
} as const;

export type SourceKey = keyof typeof CRAWLERS;

async function saveArticles(articles: NewArticle[]): Promise<number> {
  if (articles.length === 0) return 0;

  const supabase = getServiceClient();
  const { data, error } = await supabase
    .from('articles')
    .upsert(articles, { onConflict: 'url', ignoreDuplicates: true })
    .select('id');

  if (error) throw new Error(error.message);
  return data?.length ?? 0;
}

async function logCrawl(
  source: string,
  status: string,
  found: number,
  saved: number,
  errorMsg?: string
) {
  const supabase = getServiceClient();
  await supabase.from('crawl_logs').insert({
    source,
    status,
    articles_found: found,
    articles_saved: saved,
    error_message: errorMsg ?? null,
  });
}

export async function runCrawler(sourceKey: SourceKey): Promise<CrawlSummary> {
  const crawlFn = CRAWLERS[sourceKey];
  const result = await crawlFn();

  if (result.error && result.articles.length === 0) {
    await logCrawl(sourceKey, 'error', 0, 0, result.error);
    return { source: sourceKey, found: 0, saved: 0, error: result.error };
  }

  const articles = result.articles;
  const found = articles.length;

  // Summarize new articles (limit to 10 per crawl to control API costs)
  const toSummarize = articles.slice(0, 10);
  const summaries = await summarizeBatch(
    toSummarize.map((a) => ({ title: a.title, description: a.description || null }))
  );

  const articlesWithSummaries = articles.map((article, i) => ({
    ...article,
    summary_ko: i < summaries.length ? summaries[i] : null,
  }));

  let saved = 0;
  try {
    saved = await saveArticles(articlesWithSummaries);
    await logCrawl(sourceKey, 'success', found, saved);
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Save failed';
    await logCrawl(sourceKey, 'error', found, saved, msg);
    return { source: sourceKey, found, saved, error: msg };
  }

  return { source: sourceKey, found, saved };
}

export async function runAllCrawlers(): Promise<CrawlSummary[]> {
  const sources = Object.keys(CRAWLERS) as SourceKey[];
  const results = await Promise.allSettled(sources.map((s) => runCrawler(s)));

  return results.map((r, i) => {
    if (r.status === 'fulfilled') return r.value;
    return {
      source: sources[i],
      found: 0,
      saved: 0,
      error: r.reason?.message || 'Unknown error',
    };
  });
}
