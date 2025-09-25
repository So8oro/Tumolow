/**
 * 무한 스크롤 거래내역 목록 컴포넌트
 */

import { useState } from 'react';
import { Transaction, FilterType } from '@/entities/transaction/model/types';
import { useInfiniteTransactions } from '@/entities/transaction/model/transactionHooks';
import {
  formatPrice,
  formatQuantity,
  getStatusText,
  getSideText,
  getStatusColor,
  getSideColor,
} from '@/entities/transaction/lib/transactionUtils';
import { getCompanyName } from '@/entities/stock/model/masterFile';
import FilterTabs from '@/shared/ui/FilterTabs';
import MonthSelector from '@/shared/ui/MonthSelector';
import InfiniteScrollTrigger from '@/shared/ui/InfiniteScrollTrigger';
import DataGroup from '@/shared/ui/DataGroup';
import { useScrollInfiniteScroll } from '@/shared/hooks/useInfiniteScroll';
import { useTransactionFilter } from '@/entities/transaction/model/useTransactionFilter';
import { groupByDate } from '@/shared/lib/dateUtils';
import {
  FILTER_TAB_OPTIONS,
  LOADING_MESSAGES,
  EMPTY_STATE_MESSAGES,
} from '@/features/myInvest/lib/constants';

interface InfiniteTransactionListProps {
  onTransactionSelect: (transaction: Transaction) => void;
}

export default function InfiniteTransactionList({
  onTransactionSelect,
}: InfiniteTransactionListProps) {
  // 무한 스크롤 훅 사용
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteTransactions();

  // 모든 페이지의 거래내역을 하나의 배열로 합치기
  const allTransactions = data?.pages.flatMap((page: any) => page.data) || [];

  // 무한 스크롤 훅
  const { loadMoreRef } = useScrollInfiniteScroll(
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  );

  // 거래내역 필터 훅
  const {
    filteredData: filteredTransactions,
    activeFilter,
    selectedMonth,
    setActiveFilter,
    setSelectedMonth,
    monthOptions,
  } = useTransactionFilter(allTransactions);

  const handleTransactionClick = (transaction: Transaction) => {
    onTransactionSelect(transaction);
  };

  // 거래내역을 날짜별로 그룹화
  const groupedTransactions = groupByDate(filteredTransactions, true);

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">거래내역</h2>
          <p className="mt-1 text-sm text-gray-500">
            주식 거래 내역을 확인하세요
          </p>
        </div>
        <div className="flex items-center gap-3">
          <MonthSelector
            value={selectedMonth}
            onChange={setSelectedMonth}
            options={monthOptions}
          />
        </div>
      </div>

      {/* 필터 탭 */}
      <FilterTabs
        tabs={FILTER_TAB_OPTIONS}
        activeTab={activeFilter}
        onTabChange={(tabKey: string) => setActiveFilter(tabKey as FilterType)}
        variant="rounded"
      />

      {/* 거래내역 목록 */}
      <div className="space-y-4">
        {Object.keys(groupedTransactions).length === 0 ? (
          <div className="py-12 text-center">
            <div className="mb-4 text-4xl text-gray-400">📋</div>
            <p className="text-lg text-gray-500">
              {activeFilter === 'ALL'
                ? EMPTY_STATE_MESSAGES.NO_TRANSACTIONS
                : activeFilter === 'BUY'
                  ? EMPTY_STATE_MESSAGES.NO_BUY_TRANSACTIONS
                  : EMPTY_STATE_MESSAGES.NO_SELL_TRANSACTIONS}
            </p>
          </div>
        ) : (
          Object.entries(groupedTransactions).map(
            ([date, dateTransactions]) => (
              <DataGroup key={date} title={date}>
                {(dateTransactions as Transaction[]).map(
                  (transaction: Transaction) => (
                    <div
                      key={transaction.orderId}
                      onClick={() => handleTransactionClick(transaction)}
                      className="cursor-pointer rounded-2xl border border-gray-100 bg-white p-5 transition-all duration-200 hover:border-gray-200 hover:bg-gray-50 hover:shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="mb-2 flex items-center gap-3">
                            <span className="text-lg font-semibold text-gray-900">
                              {getCompanyName(transaction.stockCode) ||
                                transaction.stockCode}
                            </span>
                            <span
                              className={`rounded-full px-3 py-1 text-sm font-medium ${
                                transaction.status === 'FILLED'
                                  ? transaction.side === 'BUY'
                                    ? 'bg-blue-100 text-blue-700'
                                    : 'bg-red-100 text-red-700'
                                  : transaction.status === 'PENDING'
                                    ? 'bg-yellow-100 text-yellow-700'
                                    : 'bg-gray-100 text-gray-700'
                              }`}
                            >
                              {transaction.status === 'FILLED'
                                ? `${getSideText(transaction.side)}완료`
                                : transaction.status === 'PENDING'
                                  ? `${getSideText(transaction.side)}대기`
                                  : `${getSideText(transaction.side)}취소`}
                            </span>
                          </div>
                          <div className="text-base font-medium text-gray-600">
                            {formatQuantity(
                              transaction.execQty || transaction.orderQty,
                            )}
                            주 ·{' '}
                            {transaction.execTotPrice
                              ? formatPrice(transaction.execTotPrice) + '원'
                              : transaction.priceType === 'MARKET'
                                ? '시장가'
                                : formatPrice(
                                    transaction.orderPrice *
                                      transaction.orderQty,
                                  ) + '원'}
                          </div>
                        </div>
                        <div className="text-right">
                          <div
                            className={`text-sm font-semibold ${getStatusColor(transaction.status)}`}
                          >
                            {getStatusText(transaction.status)}
                          </div>
                        </div>
                      </div>
                    </div>
                  ),
                )}
              </DataGroup>
            ),
          )
        )}

        {/* 무한 스크롤 트리거 */}
        <InfiniteScrollTrigger
          ref={loadMoreRef}
          onLoadMore={fetchNextPage}
          hasNextPage={hasNextPage}
          isLoading={isFetchingNextPage}
          loadingText={LOADING_MESSAGES.LOADING_MORE}
          endText="모든 거래내역을 불러왔습니다"
        />
      </div>
    </div>
  );
}
