import { CrawlResult, NewArticle } from './base';

const BASE_URL = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils';
const SEARCH_TERMS = 'infectious disease[MeSH] OR epidemic[Title] OR outbreak[Title] OR pandemic[Title]';

interface ESearchResult {
  esearchresult: { idlist: string[] };
}

interface SummaryItem {
  uid: string;
  title: string;
  source: string;
  pubdate: string;
  authors: Array<{ name: string }>;
}

interface ESummaryResult {
  result: Record<string, SummaryItem>;
}

export async function crawlPubMed(): Promise<CrawlResult> {
  try {
    const searchRes = await fetch(
      `${BASE_URL}/esearch.fcgi?db=pubmed&term=${encodeURIComponent(SEARCH_TERMS)}&sort=date&retmax=15&retmode=json&datetype=pdat&reldate=7`,
      { signal: AbortSignal.timeout(12000) }
    );

    if (!searchRes.ok) throw new Error(`PubMed search failed: ${searchRes.status}`);

    const searchData: ESearchResult = await searchRes.json();
    const ids = searchData.esearchresult?.idlist || [];

    if (ids.length === 0) return { source: 'PubMed', articles: [] };

    const summaryRes = await fetch(
      `${BASE_URL}/esummary.fcgi?db=pubmed&id=${ids.join(',')}&retmode=json`,
      { signal: AbortSignal.timeout(12000) }
    );

    if (!summaryRes.ok) throw new Error(`PubMed summary failed: ${summaryRes.status}`);

    const summaryData: ESummaryResult = await summaryRes.json();
    const result = summaryData.result || {};

    const articles: NewArticle[] = ids
      .map((id): NewArticle | null => {
        const item = result[id];
        if (!item || !item.title) return null;

        const authors = item.authors?.slice(0, 3).map((a) => a.name).join(', ') || '';
        const description = authors ? `${item.source} | ${authors}` : item.source;

        return {
          source: 'PubMed',
          title: item.title.replace(/\.$/, ''),
          url: `https://pubmed.ncbi.nlm.nih.gov/${id}/`,
          description,
          published_at: item.pubdate ? new Date(item.pubdate).toISOString() : undefined,
          tags: ['PubMed', 'research', 'peer-reviewed'],
        };
      })
      .filter((a): a is NewArticle => a !== null);

    return { source: 'PubMed', articles };
  } catch (error) {
    return {
      source: 'PubMed',
      articles: [],
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
