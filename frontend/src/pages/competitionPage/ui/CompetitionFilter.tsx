import { useState } from 'react';

type FilterType = 'all' | 'ongoing' | 'upcoming' | 'ended';

interface CompetitionFilterProps {
  onFilterChange: (filter: FilterType) => void;
}

function CompetitionFilter({ onFilterChange }: CompetitionFilterProps) {
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');

  const filters = [
    { key: 'all', label: '전체', count: 0, color: 'bg-indigo-500' },
    { key: 'ongoing', label: '진행 중', count: 0, color: 'bg-green-500' },
    { key: 'upcoming', label: '시작 전', count: 0, color: 'bg-blue-500' },
    { key: 'ended', label: '종료', count: 0, color: 'bg-gray-500' },
  ] as const;

  const handleFilterClick = (filter: FilterType) => {
    setActiveFilter(filter);
    onFilterChange(filter);
  };

  return (
    <div
      aria-label="대회 필터"
      className="mb-6 flex gap-2 overflow-x-auto pb-2"
    >
      {filters.map(filter => (
        <button
          key={filter.key}
          onClick={() => handleFilterClick(filter.key)}
          className={`rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
            activeFilter === filter.key
              ? filter.color + ' text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          {filter.label}
          {filter.count > 0 && (
            <span className="ml-1 rounded-full bg-white/20 px-2 py-0.5 text-xs text-white">
              {filter.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

export default CompetitionFilter;
