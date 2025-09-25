/**
 * 거래내역 상세 정보 컴포넌트
 */

import { useNavigate } from 'react-router-dom';
import { Transaction } from '@/entities/transaction/model/types';
import {
  formatDateTime,
  formatPrice,
  formatQuantity,
  getStatusText,
  getSideText,
  getOrderTypeText,
  getPriceTypeText,
  getStatusColor,
  getSideColor,
} from '@/entities/transaction/lib/transactionUtils';
import { getCompanyName } from '@/entities/stock/model/masterFile';
import { getLogo } from '@/shared/lib/logoLoader';

interface TransactionDetailProps {
  transaction: Transaction;
}

export default function TransactionDetail({
  transaction,
}: TransactionDetailProps) {
  const navigate = useNavigate();
  const companyName = getCompanyName(transaction.stockCode);

  const handleGoToStockDetail = () => {
    navigate(`/stockDetail/${transaction.stockCode}`);
  };

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="flex items-center justify-between gap-4 border-b border-gray-200 pb-6">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <div className="h-16 w-16 overflow-hidden rounded-2xl shadow-lg">
            <img
              src={getLogo(transaction.stockCode)}
              alt={companyName || transaction.stockCode}
              className="h-full w-full object-cover"
              onError={e => {
                // 로고가 없으면 기본 아이콘으로 대체
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
                const parent = target.parentElement;
                if (parent) {
                  parent.innerHTML = `
                    <div class="w-full h-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                      <span class="text-white text-xl font-bold">${(companyName || transaction.stockCode).charAt(0)}</span>
                    </div>
                  `;
                }
              }}
            />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="mb-1 text-2xl leading-tight font-bold break-words text-gray-900">
              {companyName || transaction.stockCode}
            </h3>
            <p className="text-sm text-gray-500">{transaction.stockCode}</p>
          </div>
        </div>
        <div className="flex flex-shrink-0 items-center gap-2">
          <button
            onClick={handleGoToStockDetail}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium whitespace-nowrap text-white transition-colors hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
          >
            <svg
              className="h-3.5 w-3.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
              />
            </svg>
            상세보기
          </button>
          <div
            className={`inline-flex items-center rounded-full px-3 py-2 text-sm font-semibold whitespace-nowrap ${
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
          </div>
        </div>
      </div>

      {/* 거래 정보 */}
      <div className="space-y-6">
        {/* 모든 거래 정보 */}
        <div className="rounded-2xl bg-gray-50 p-6">
          <h4 className="mb-6 text-xl font-bold text-gray-900">
            거래 상세 정보
          </h4>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="mb-2 text-sm text-gray-500">거래구분</p>
              <p
                className={`text-xl font-bold ${getSideColor(transaction.side)}`}
              >
                {getSideText(transaction.side)}
              </p>
            </div>
            <div>
              <p className="mb-2 text-sm text-gray-500">거래상태</p>
              <p
                className={`text-xl font-bold ${getStatusColor(transaction.status)}`}
              >
                {getStatusText(transaction.status)}
              </p>
            </div>
            <div>
              <p className="mb-2 text-sm text-gray-500">주문유형</p>
              <p className="text-lg font-semibold text-gray-900">
                {getOrderTypeText(transaction.orderType)}
              </p>
            </div>
            <div>
              <p className="mb-2 text-sm text-gray-500">가격유형</p>
              <p
                className={`text-lg font-semibold ${
                  transaction.priceType === 'MARKET'
                    ? 'text-purple-700'
                    : 'text-gray-900'
                }`}
              >
                {getPriceTypeText(transaction.priceType)}
              </p>
            </div>
            <div>
              <p className="mb-2 text-sm text-gray-500">
                {transaction.priceType === 'MARKET' ? '시장가' : '주문가격'}
              </p>
              <p
                className={`text-xl font-bold ${
                  transaction.priceType === 'MARKET'
                    ? 'text-purple-700'
                    : 'text-gray-900'
                }`}
              >
                {transaction.priceType === 'MARKET'
                  ? '시장가'
                  : `${formatPrice(transaction.orderPrice)}원`}
              </p>
            </div>
            <div>
              <p className="mb-2 text-sm text-gray-500">주문수량</p>
              <p className="text-xl font-bold text-gray-900">
                {formatQuantity(transaction.orderQty)}주
              </p>
            </div>
            <div>
              <p className="mb-2 text-sm text-gray-500">주문시간</p>
              <p className="text-lg font-semibold text-gray-900">
                {formatDateTime(transaction.orderTime)}
              </p>
            </div>
          </div>
        </div>

        {/* 체결 정보 (체결된 경우만) */}
        {transaction.status === 'FILLED' && (
          <div className="rounded-2xl border border-green-200 bg-green-50 p-6">
            <h4 className="mb-6 text-xl font-bold text-green-800">체결 정보</h4>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="mb-2 text-sm text-green-600">체결가격</p>
                <p className="text-xl font-bold text-green-800">
                  {transaction.execPrice
                    ? formatPrice(transaction.execPrice)
                    : '-'}
                  원
                </p>
              </div>
              <div>
                <p className="mb-2 text-sm text-green-600">체결수량</p>
                <p className="text-xl font-bold text-green-800">
                  {transaction.execQty
                    ? formatQuantity(transaction.execQty)
                    : '-'}
                  주
                </p>
              </div>
              <div>
                <p className="mb-2 text-sm text-green-600">체결금액</p>
                <p className="text-2xl font-bold text-green-800">
                  {transaction.execTotPrice
                    ? formatPrice(transaction.execTotPrice)
                    : '-'}
                  원
                </p>
              </div>
              {transaction.execTime && (
                <div>
                  <p className="mb-2 text-sm text-green-600">체결시간</p>
                  <p className="text-lg font-semibold text-green-800">
                    {formatDateTime(transaction.execTime)}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
