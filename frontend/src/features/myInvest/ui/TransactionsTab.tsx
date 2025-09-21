/**
 * 거래내역 탭 컴포넌트
 */

import { useState, Suspense } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Transaction, TransactionDetail, InfiniteTransactionList } from '@/entities/transaction';
import ErrorBoundary from '@/shared/ui/ErrorBoundary';

// 거래내역 콘텐츠 컴포넌트 (Suspense 내부에서 사용)
function TransactionsContent() {
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [searchParams] = useSearchParams();
  const stockCode = searchParams.get('stockCode');

  const handleTransactionSelect = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
  };

  const handleCloseDetail = () => {
    setSelectedTransaction(null);
  };

  return (
    <div className="relative flex h-full">
      {/* 거래내역 목록 */}
      <div className={`transition-all duration-500 ease-in-out ${selectedTransaction ? 'w-1/2 pr-4' : 'w-full'}`}>
        <InfiniteTransactionList
          onTransactionSelect={handleTransactionSelect}
        />
      </div>

      {/* 거래내역 상세정보 사이드바 */}
      <div className={`transition-all duration-500 ease-in-out ${
        selectedTransaction
          ? 'w-1/2 pl-4 opacity-100 translate-x-0'
          : 'w-0 pl-0 opacity-0 translate-x-full'
      }`}>
        {selectedTransaction && (
          <div className="bg-white rounded-2xl p-6 border border-gray-200 h-full overflow-y-auto relative shadow-lg">
            {/* 닫기 버튼 */}
            <button
              onClick={handleCloseDetail}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-2xl z-10 transition-colors duration-200"
            >
              ×
            </button>

            <TransactionDetail transaction={selectedTransaction} />
          </div>
        )}
      </div>
    </div>
  );
}

// 로딩 스켈레톤 컴포넌트
function TransactionSkeleton() {
  return (
    <div className="w-full space-y-6">
      {/* 헤더 스켈레톤 */}
      <div className="flex items-center justify-between">
        <div>
          <div className="h-8 bg-gray-200 rounded w-32 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-48"></div>
        </div>
        <div className="h-10 bg-gray-200 rounded w-32"></div>
      </div>

      {/* 필터 탭 스켈레톤 */}
      <div className="flex space-x-1 bg-gray-50 p-1 rounded-xl">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex-1 h-10 bg-gray-200 rounded-xl"></div>
        ))}
      </div>

      {/* 거래내역 목록 스켈레톤 */}
      <div className="space-y-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="p-5 bg-white rounded-2xl border border-gray-100">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <div className="h-6 bg-gray-200 rounded w-24"></div>
                  <div className="h-6 bg-gray-200 rounded w-16"></div>
                </div>
                <div className="h-5 bg-gray-200 rounded w-32"></div>
              </div>
              <div className="h-5 bg-gray-200 rounded w-12"></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function TransactionsTab() {
  return (
    <ErrorBoundary
      fallbackRender={({ error, resetErrorBoundary }) => (
        <div className="text-center py-12">
          <div className="text-red-500 text-4xl mb-4">⚠️</div>
          <p className="text-gray-500 text-lg mb-4">거래내역을 불러오는 중 오류가 발생했습니다</p>
          <button
            onClick={resetErrorBoundary}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            다시 시도
          </button>
        </div>
      )}
    >
      <Suspense fallback={<TransactionSkeleton />}>
        <TransactionsContent />
      </Suspense>
    </ErrorBoundary>
  );
}