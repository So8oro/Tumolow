import { ReactNode } from 'react';

interface ErrorFallbackProps {
  error: Error | unknown;
  reset: () => void;
  title?: string;
  description?: string;
  actionText?: string;
  className?: string;
}

export default function ErrorFallback({ 
  error, 
  reset, 
  title = "데이터를 불러올 수 없습니다",
  description,
  actionText = "다시 시도",
  className = ""
}: ErrorFallbackProps) {
  const errorMessage = error instanceof Error ? error.message : "알 수 없는 오류가 발생했습니다.";
  
  return (
    <div 
      role="alert" 
      className={`w-full rounded-md border border-red-200 bg-red-50 p-6 text-center ${className}`}
    >
      <h3 className="text-lg font-semibold text-red-800 mb-2">{title}</h3>
      <p className="text-sm text-red-700 mb-4">
        {description || errorMessage}
      </p>
      <button 
        onClick={reset} 
        className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
      >
        {actionText}
      </button>
    </div>
  );
}
