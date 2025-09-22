import { SEARCH_PLACEHOLDERS } from '../model/constants';

interface SearchTriggerButtonProps {
  onClick: () => void;
  className?: string;
}

const SearchTriggerButton = ({ onClick, className = '' }: SearchTriggerButtonProps) => {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-3 px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-all duration-200 border border-gray-200 hover:border-gray-300 ${className}`}
    >
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
      <div className="flex items-center gap-2">
        <kbd className="px-2 py-1 bg-blue-50 border border-blue-200 rounded text-xs font-mono text-blue-600 shadow-sm">
          /
        </kbd>
        <span className="text-sm text-gray-500">를 눌러 검색하세요</span>
      </div>
    </button>
  );
};

export default SearchTriggerButton;
