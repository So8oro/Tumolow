import React, { useEffect } from 'react';
import { useOrderHistory, useCancelOrder } from '@/entities/order/model/hooks';
import { OrderHistoryItem } from '@/entities/order/model/types';
import { getCompanyName } from '@/entities/stock/model/masterFile';
import { getLogo } from '@/shared/lib/logoLoader';
import {
  getStatusText,
  getStatusColor,
  getSideText,
  getSideColor,
  getSideBgColor,
  formatPrice,
  formatTime,
  isOrderCancellable,
} from '@/widgets/order/lib/orderUtils';

interface OrderHistoryProps {
  stockCode?: string;
  className?: string;
}

const OrderHistory: React.FC<OrderHistoryProps> = ({
  stockCode,
  className = '',
}) => {
  const {
    data: orders,
    isLoading,
    error,
    refetch,
  } = useOrderHistory(stockCode);
  const { cancelOrder, isLoading: isCancelling } = useCancelOrder();

  useEffect(() => {
    refetch();
  }, [stockCode, refetch]);

  const handleCancelOrder = async (orderId: number) => {
    const result = await cancelOrder(orderId);
    if (result) {
      refetch(); // 주문 내역 새로고침
    }
  };

  if (isLoading) {
    return (
      <div className={`flex flex-col ${className}`}>
        <div className="flex items-center justify-center p-8">
          <div className="text-sm text-gray-500">로딩 중...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`flex flex-col ${className}`}>
        <div className="flex items-center justify-center p-8">
          <div className="text-sm text-red-500">
            오류가 발생했습니다: {error.message}
          </div>
        </div>
      </div>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <div className={`flex flex-col ${className}`}>
        <div className="flex items-center justify-center p-8">
          <div className="text-sm text-gray-500">주문 내역이 없습니다.</div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex h-full flex-col ${className}`}>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="divide-y divide-gray-100">
          {orders.map(order => {
            const companyName = getCompanyName(order.stockCode);
            return (
              <div
                key={order.orderId}
                className={`border-l-4 p-4 hover:bg-gray-50 ${getSideBgColor(order.side)}`}
              >
                {/* 헤더: 기업 정보와 매수/매도 구분 */}
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    {/* 기업 로고 */}
                    <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-white">
                      <img
                        src={getLogo(order.stockCode)}
                        alt={`${companyName} 로고`}
                        className="h-full w-full object-cover"
                        onError={e => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = 'none';
                          const parent = target.parentElement;
                          if (parent) {
                            parent.innerHTML = `
                              <div class="w-full h-full bg-gradient-to-br from-gray-400 to-gray-500 flex items-center justify-center">
                                <span class="text-white text-sm font-bold">${(companyName || order.stockCode).charAt(0)}</span>
                              </div>
                            `;
                          }
                        }}
                      />
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">
                        {companyName || order.stockCode}
                      </div>
                      <div className="text-sm text-gray-500">
                        {order.stockCode}
                      </div>
                    </div>
                  </div>

                  {/* 매수/매도 배지 */}
                  <div className="flex items-center space-x-2">
                    <span
                      className={`rounded-full border px-3 py-1 text-sm font-semibold ${getSideBgColor(order.side)} ${getSideColor(order.side)}`}
                    >
                      {getSideText(order.side)}
                    </span>
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-medium ${getStatusColor(order.status)}`}
                    >
                      {getStatusText(order.status)}
                    </span>
                  </div>
                </div>

                {/* 주문 정보 */}
                <div className="mb-3 grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-lg border border-gray-100 bg-white p-3">
                    <div className="mb-1 text-xs text-gray-500">주문가</div>
                    <div className="font-semibold text-gray-900">
                      {order.priceType === 'MARKET'
                        ? '시장가'
                        : `${formatPrice(order.orderPrice)}원`}
                    </div>
                  </div>
                  <div className="rounded-lg border border-gray-100 bg-white p-3">
                    <div className="mb-1 text-xs text-gray-500">주문수량</div>
                    <div className="font-semibold text-gray-900">
                      {order.orderQty}주
                    </div>
                  </div>
                  {order.execPrice && (
                    <div className="rounded-lg border border-gray-100 bg-white p-3">
                      <div className="mb-1 text-xs text-gray-500">체결가</div>
                      <div className="font-semibold text-gray-900">
                        {formatPrice(order.execPrice)}원
                      </div>
                    </div>
                  )}
                  {order.execQty && (
                    <div className="rounded-lg border border-gray-100 bg-white p-3">
                      <div className="mb-1 text-xs text-gray-500">체결수량</div>
                      <div className="font-semibold text-gray-900">
                        {order.execQty}주
                      </div>
                    </div>
                  )}
                </div>

                {/* 하단: 시간과 취소 버튼 */}
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">
                    {formatTime(order.orderTime)}
                  </span>
                  {isOrderCancellable(order.status) && (
                    <button
                      onClick={() => handleCancelOrder(order.orderId)}
                      disabled={isCancelling}
                      className="rounded-md bg-red-50 px-3 py-1 text-xs font-medium text-red-600 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isCancelling ? '취소 중...' : '취소'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default OrderHistory;
