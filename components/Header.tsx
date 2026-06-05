'use client';

import { useState } from 'react';

interface HeaderProps {
  totalArticles: number;
  onCrawl: () => Promise<void>;
}

export default function Header({ totalArticles, onCrawl }: HeaderProps) {
  const [crawling, setCrawling] = useState(false);
  const [lastResult, setLastResult] = useState<string | null>(null);

  const handleCrawl = async () => {
    setCrawling(true);
    setLastResult(null);
    try {
      await onCrawl();
      setLastResult('크롤링 완료! 페이지를 새로고침하세요.');
    } catch {
      setLastResult('크롤링 중 오류가 발생했습니다.');
    } finally {
      setCrawling(false);
    }
  };

  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-10 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">Medical News Agent</h1>
                <p className="text-xs text-gray-500">최신 의료 뉴스 자동 수집 및 한국어 요약</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-xs text-gray-500">총 기사</p>
              <p className="text-lg font-bold text-blue-600">{totalArticles.toLocaleString()}</p>
            </div>

            <div className="flex flex-col items-end gap-1">
              <button
                onClick={handleCrawl}
                disabled={crawling}
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-medium rounded-lg transition-colors"
              >
                {crawling ? (
                  <>
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    수집 중...
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    뉴스 수집
                  </>
                )}
              </button>
              {lastResult && (
                <p className="text-xs text-green-600">{lastResult}</p>
              )}
            </div>
          </div>
        </div>

        {/* Source indicators */}
        <div className="mt-3 flex flex-wrap gap-2">
          {[
            { name: 'WHO', color: 'bg-sky-500' },
            { name: 'CDC', color: 'bg-blue-700' },
            { name: 'NIH', color: 'bg-emerald-600' },
            { name: 'PubMed', color: 'bg-violet-600' },
            { name: 'MedicalXpress', color: 'bg-orange-500' },
            { name: 'Google News', color: 'bg-indigo-500' },
            { name: 'Reuters', color: 'bg-amber-500' },
          ].map((s) => (
            <span key={s.name} className="inline-flex items-center gap-1.5 text-xs text-gray-600">
              <span className={`w-2 h-2 rounded-full ${s.color}`} />
              {s.name}
            </span>
          ))}
        </div>
      </div>
    </header>
  );
}
