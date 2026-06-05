'use client';

const SOURCES = ['all', 'WHO', 'CDC', 'NIH', 'PubMed', 'MedicalXpress', 'Google News', 'Reuters'];

interface Props {
  selected: string;
  onChange: (source: string) => void;
  counts: Record<string, number>;
}

export default function SourceFilter({ selected, onChange, counts }: Props) {
  return (
    <div className="flex flex-wrap gap-2">
      {SOURCES.map((source) => {
        const isActive = selected === source;
        const count = source === 'all'
          ? Object.values(counts).reduce((a, b) => a + b, 0)
          : counts[source] || 0;

        return (
          <button
            key={source}
            onClick={() => onChange(source)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all border ${
              isActive
                ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300 hover:bg-gray-50'
            }`}
          >
            {source === 'all' ? '전체' : source}
            {count > 0 && (
              <span
                className={`text-xs px-1.5 py-0.5 rounded-full ${
                  isActive ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-500'
                }`}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
