import { Suspense } from "react";
import { QueryBoundary } from "@/shared/ui/QueryBoundary";
import AssetsTabContent from "./AssetsTabContent";
import AssetsTabSkeleton from "./AssetsTabSkeleton";

function AssetsTab() {
  return (
    <QueryBoundary
      pendingFallback={<AssetsTabSkeleton />}
      errorFallback={(reset: () => void, error: unknown) => (
        <div
          role="alert"
          className="w-full rounded-md border border-red-200 bg-red-50 p-6 text-center"
        >
          <div className="mb-4">
            <div className="mx-auto h-12 w-12 rounded-full bg-red-100 flex items-center justify-center mb-3">
              <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-red-800 mb-2">데이터를 불러올 수 없습니다</h3>
            <p className="text-sm text-red-700 mb-4">
              {(error as Error)?.message || "알 수 없는 오류가 발생했습니다."}
            </p>
          </div>
          <button
            onClick={reset}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
          >
            다시 시도
          </button>
        </div>
      )}
    >
      <Suspense fallback={<AssetsTabSkeleton />}>
        <AssetsTabContent />
      </Suspense>
    </QueryBoundary>
  );
}

export default AssetsTab;
