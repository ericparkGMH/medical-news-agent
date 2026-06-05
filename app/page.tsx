'use client';

import { useState, useEffect, useCallback } from 'react';
import Header from '@/components/Header';
import SourceFilter from '@/components/SourceFilter';
import ArticleCard from '@/components/ArticleCard';
import { Article } from '@/lib/supabase';

const PAGE_SIZE = 24;

export default function Home() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [source, setSource] = useState('all');
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sourceCounts, setSourceCounts] = useState<Record<string, number>>({});

  const fetchArticles = useCallback(async (reset = false) => {
    setLoading(true);
    const currentPage = reset ? 1 : page;
    const params = new URLSearchParams({
      page: String(currentPage),
      limit: String(PAGE_SIZE),
    });
    if (source !== 'all') params.set('source', source);
    if (search) params.set('search', search);

    try {
      const res = await fetch(`/api/articles?${params}`);
      const data = await res.json();
      setArticles(data.articles || []);
      setTotal(data.total || 0);
      if (reset) setPage(1);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [page, source, search]);

  const fetchSourceCounts = useCallback(async () => {
    const sources = ['WHO', 'CDC', 'NIH', 'PubMed', 'MedicalXpress', 'Google News', 'Reuters'];
    const counts: Record<string, number> = {};
    await Promise.all(
      sources.map(async (s) => {
        const res = await fetch(`/api/articles?source=${encodeURIComponent(s)}&limit=1`);
        const data = await res.json();
        counts[s] = data.total || 0;
      })
    );
    setSourceCounts(counts);
  }, []);

  useEffect(() => {
    fetchArticles(true);
  }, [source, search]);

  useEffect(() => {
    if (page > 1) fetchArticles();
  }, [page]);

  useEffect(() => {
    fetchSourceCounts();
  }, []);

  const handleCrawl = async () => {
    const res = await fetch('/api/crawl', { method: 'POST', body: JSON.stringify({}) });
    if (!res.ok) throw new Error('Crawl failed');
    await fetchSourceCounts();
    await fetchArticles(true);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
  };

  const handleSourceChange = (s: string) => {
    setSource(s);
    setPage(1);
  };

  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header totalArticles={total} onCrawl={handleCrawl} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Search */}
        <form onSubmit={handleSearch} className="mb-5">
          <div className="relative">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="기사 제목 검색..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full pl-10 pr-24 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-blue-600 text-white text-xs font-medium rounded-lg hover:bg-blue-700 transition-colors"
            >
              검색
            </button>
          </div>
        </form>

        {/* Source filter */}
        <div className="mb-5">
          <SourceFilter
            selected={source}
            onChange={handleSourceChange}
            counts={sourceCounts}
          />
        </div>

        {/* Results info */}
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm text-gray-500">
            {loading ? '로딩 중...' : (
              <>
                <span className="font-semibold text-gray-900">{total.toLocaleString()}</span>개 기사
                {source !== 'all' && ` · ${source}`}
                {search && ` · "${search}"`}
              </>
            )}
          </p>
        </div>

        {/* Article grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-100 h-64 animate-pulse">
                <div className="p-5 space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-1/3" />
                  <div className="h-4 bg-gray-200 rounded w-full" />
                  <div className="h-4 bg-gray-200 rounded w-5/6" />
                  <div className="h-20 bg-gray-100 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : articles.length === 0 ? (
          <div className="text-center py-16">
            <svg className="w-12 h-12 text-gray-300 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="text-gray-500 font-medium">기사가 없습니다</p>
            <p className="text-gray-400 text-sm mt-1">상단의 뉴스 수집 버튼을 눌러 시작하세요</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {articles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50 transition-colors"
            >
              이전
            </button>
            <span className="text-sm text-gray-600">
              {page} / {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50 transition-colors"
            >
              다음
            </button>
          </div>
        )}
      </main>

      <footer className="mt-12 border-t border-gray-100 py-6 text-center">
        <p className="text-xs text-gray-400">
          Medical News Agent · WHO, CDC, NIH, PubMed, MedicalXpress, Google News, Reuters
          · 6시간마다 자동 업데이트
        </p>
      </footer>
    </div>
  );
}
