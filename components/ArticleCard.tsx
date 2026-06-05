'use client';

import { Article } from '@/lib/supabase';
import { formatDistanceToNow } from 'date-fns';
import { ko } from 'date-fns/locale';

const SOURCE_COLORS: Record<string, string> = {
  WHO: 'bg-sky-100 text-sky-700 border-sky-200',
  CDC: 'bg-blue-100 text-blue-800 border-blue-200',
  NIH: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  PubMed: 'bg-violet-100 text-violet-700 border-violet-200',
  MedicalXpress: 'bg-orange-100 text-orange-700 border-orange-200',
  'Google News': 'bg-indigo-100 text-indigo-700 border-indigo-200',
  Reuters: 'bg-amber-100 text-amber-700 border-amber-200',
};

const SOURCE_DOTS: Record<string, string> = {
  WHO: 'bg-sky-500',
  CDC: 'bg-blue-700',
  NIH: 'bg-emerald-600',
  PubMed: 'bg-violet-600',
  MedicalXpress: 'bg-orange-500',
  'Google News': 'bg-indigo-500',
  Reuters: 'bg-amber-500',
};

export default function ArticleCard({ article }: { article: Article }) {
  const badgeClass = SOURCE_COLORS[article.source] || 'bg-gray-100 text-gray-700 border-gray-200';
  const dotClass = SOURCE_DOTS[article.source] || 'bg-gray-400';

  const timeAgo = article.published_at
    ? formatDistanceToNow(new Date(article.published_at), { addSuffix: true, locale: ko })
    : formatDistanceToNow(new Date(article.collected_at), { addSuffix: true, locale: ko });

  return (
    <article className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col h-full">
      <div className="p-5 flex flex-col flex-1">
        {/* Source badge */}
        <div className="flex items-center gap-2 mb-3">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${badgeClass}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />
            {article.source}
          </span>
          <span className="text-xs text-gray-400 ml-auto">{timeAgo}</span>
        </div>

        {/* Title */}
        <h3 className="text-sm font-semibold text-gray-900 leading-snug mb-3 line-clamp-2 flex-grow-0">
          {article.title}
        </h3>

        {/* Korean summary */}
        {article.summary_ko ? (
          <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 mb-3 flex-1">
            <p className="text-xs font-medium text-blue-600 mb-1">한국어 요약</p>
            <p className="text-xs text-gray-700 leading-relaxed line-clamp-3">
              {article.summary_ko}
            </p>
          </div>
        ) : article.description ? (
          <div className="flex-1">
            <p className="text-xs text-gray-500 leading-relaxed line-clamp-3">
              {article.description}
            </p>
          </div>
        ) : (
          <div className="flex-1" />
        )}

        {/* Tags */}
        {article.tags && article.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {article.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Link */}
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-800 transition-colors"
        >
          원문 보기
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </a>
      </div>
    </article>
  );
}
