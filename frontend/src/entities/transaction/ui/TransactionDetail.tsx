/**
 * 거래내역 상세 정보 컴포넌트
 */

import { Transaction } from '../model/types';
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
} from '../lib/transactionUtils';
import { getCompanyName } from '@/entities/stock/model/masterFile';

interface TransactionDetailProps {
  transaction: Transaction;
}

export default function TransactionDetail({ transaction }: TransactionDetailProps) {
  const companyName = getCompanyName(transaction.stockCode);
  
  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="flex items-center gap-4 pb-6 border-b border-gray-200">
        <div className="w-16 h-16 rounded-2xl overflow-hidden shadow-lg">
          <img 
            src={`/src/assets/companyLogos/${transaction.stockCode}.png`}
            alt={companyName || transaction.stockCode}
            className="w-full h-full object-cover"
            onError={(e) => {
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
        <div className="flex-1">
          <h3 className="text-2xl font-bold text-gray-900 mb-1">
            {companyName || transaction.stockCode}
          </h3>
          <p className="text-sm text-gray-500 mb-2">{transaction.stockCode}</p>
          <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
            transaction.status === 'FILLED'
              ? (transaction.side === 'BUY' ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700')
              : transaction.status === 'PENDING'
              ? 'bg-yellow-100 text-yellow-700'
              : 'bg-gray-100 text-gray-700'
          }`}>
            {transaction.status === 'FILLED' ? `${getSideText(transaction.side)}완료` :
             transaction.status === 'PENDING' ? `${getSideText(transaction.side)}대기` :
             `${getSideText(transaction.side)}취소`}
          </div>
        </div>
      </div>

      {/* 거래 정보 */}
      <div className="space-y-6">
        {/* 모든 거래 정보 */}
        <div className="bg-gray-50 rounded-2xl p-6">
          <h4 className="text-xl font-bold text-gray-900 mb-6">거래 상세 정보</h4>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="text-sm text-gray-500 mb-2">거래구분</p>
              <p className={`text-xl font-bold ${getSideColor(transaction.side)}`}>
                {getSideText(transaction.side)}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-2">거래상태</p>
              <p className={`text-xl font-bold ${getStatusColor(transaction.status)}`}>
                {getStatusText(transaction.status)}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-2">주문유형</p>
              <p className="text-lg font-semibold text-gray-900">
                {getOrderTypeText(transaction.orderType)}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-2">가격유형</p>
              <p className="text-lg font-semibold text-gray-900">
                {getPriceTypeText(transaction.priceType)}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-2">주문가격</p>
              <p className="text-xl font-bold text-gray-900">
                {formatPrice(transaction.orderPrice)}원
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-2">주문수량</p>
              <p className="text-xl font-bold text-gray-900">
                {formatQuantity(transaction.orderQty)}주
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-2">주문시간</p>
              <p className="text-lg font-semibold text-gray-900">
                {formatDateTime(transaction.orderTime)}
              </p>
            </div>
          </div>
        </div>

        {/* 체결 정보 (체결된 경우만) */}
        {transaction.status === 'FILLED' && (
          <div className="bg-green-50 rounded-2xl p-6 border border-green-200">
            <h4 className="text-xl font-bold text-green-800 mb-6">체결 정보</h4>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-green-600 mb-2">체결가격</p>
                <p className="text-xl font-bold text-green-800">
                  {transaction.execPrice ? formatPrice(transaction.execPrice) : '-'}원
                </p>
              </div>
              <div>
                <p className="text-sm text-green-600 mb-2">체결수량</p>
                <p className="text-xl font-bold text-green-800">
                  {transaction.execQty ? formatQuantity(transaction.execQty) : '-'}주
                </p>
              </div>
              <div>
                <p className="text-sm text-green-600 mb-2">체결금액</p>
                <p className="text-2xl font-bold text-green-800">
                  {transaction.execTotPrice ? formatPrice(transaction.execTotPrice) : '-'}원
                </p>
              </div>
              {transaction.execTime && (
                <div>
                  <p className="text-sm text-green-600 mb-2">체결시간</p>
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
