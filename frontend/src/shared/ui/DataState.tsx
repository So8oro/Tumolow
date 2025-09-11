import React from 'react';

interface DataStateProps {
  isLoading: boolean;
  error: unknown;
  loadingFallback: React.ReactNode;
  errorFallback?: (reset?: () => void, error?: unknown) => React.ReactNode;
  children: React.ReactNode;
}

function DataState({
  isLoading,
  error,
  loadingFallback,
  errorFallback,
  children,
}: DataStateProps) {
  if (isLoading) {
    return <>{loadingFallback}</>;
  }

  if (error) {
    if (errorFallback) {
      return <>{errorFallback(undefined, error)}</>;
    }
    return (
      <div
        role="alert"
        className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
      >
        데이터를 불러오는 중 오류가 발생했습니다.
      </div>
    );
  }

  return <>{children}</>;
}

export default DataState;




