import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  OrderFormProps,
  OrderRequest,
  OrderSide,
  PriceType,
} from '@/entities/order/model/types';
import { useCreateOrder } from '@/entities/order/model/hooks';
import { useMe } from '@/features/auth/api/me';
import { useOrderStore } from '@/shared/store/orderStore';
import { useCashBalance } from '@/entities/user/model/hooks';

const OrderForm: React.FC<OrderFormProps> = ({
  stockCode,
  currentPrice = 0,
  onOrderSuccess,
  className = '',
}) => {
  // 상태
  const [side, setSide] = useState<OrderSide>('BUY');
  const [priceType, setPriceType] = useState<PriceType>('LIMIT');
  const [orderQty, setOrderQty] = useState<number>(1);

  // 훅
  const { createOrder, isLoading, error } = useCreateOrder();
  const { data: me, isLoading: isMeLoading } = useMe();
  const {
    data: cashBalance,
    isLoading: isCashBalanceLoading,
    error: cashBalanceError,
  } = useCashBalance();
  const navigate = useNavigate();

  // 전역 상태
  const { orderPrice, setOrderPrice } = useOrderStore();

  // 현재가 변동 시 지정가 기본값 갱신 (전역 상태가 0일 때만)
  useEffect(() => {
    if (currentPrice > 0 && orderPrice === 0) {
      setOrderPrice(currentPrice);
    }
  }, [currentPrice, orderPrice, setOrderPrice]);

  // 시장가 선택 시 가격을 현재가로 고정
  useEffect(() => {
    if (priceType === 'MARKET' && currentPrice > 0) {
      setOrderPrice(currentPrice);
    }
  }, [priceType, currentPrice, setOrderPrice]);

  // 가격 변경 시 수량 재계산 (구매 가능 금액 대비)
  useEffect(() => {
    if (!cashBalance?.cashBalance || cashBalanceError) return;

    const currentOrderPrice = priceType === 'LIMIT' ? orderPrice : currentPrice;
    if (currentOrderPrice <= 0) return;

    // 현재 수량으로 계산된 총 금액
    const currentTotalAmount = orderQty * currentOrderPrice;

    // 구매 가능 금액을 초과하는 경우 수량 조정
    if (currentTotalAmount > cashBalance.cashBalance) {
      const maxQty = Math.floor(cashBalance.cashBalance / currentOrderPrice);
      if (maxQty >= 1) {
        setOrderQty(maxQty);
      }
    }
  }, [
    orderPrice,
    currentPrice,
    priceType,
    cashBalance?.cashBalance,
    cashBalanceError,
  ]);

  // 수량 조절
  const handleQtyChange = (value: number) => {
    const newQty = Math.max(1, value);

    // 구매 가능 금액 검증
    if (cashBalance?.cashBalance && !cashBalanceError) {
      const currentOrderPrice =
        priceType === 'LIMIT' ? orderPrice : currentPrice;
      if (currentOrderPrice > 0) {
        const maxQty = Math.floor(cashBalance.cashBalance / currentOrderPrice);
        setOrderQty(Math.min(newQty, maxQty));
        return;
      }
    }

    setOrderQty(newQty);
  };

  const handleQtyPercentage = (percentage: number) => {
    if (!cashBalance?.cashBalance || cashBalanceError) return;

    // 현재 가격 (지정가면 orderPrice, 시장가면 currentPrice)
    const currentOrderPrice = priceType === 'LIMIT' ? orderPrice : currentPrice;
    if (currentOrderPrice <= 0) return;

    // 구매 가능 금액 대비 수량 계산
    const maxQty = Math.floor(cashBalance.cashBalance / currentOrderPrice);
    const newQty = Math.floor((maxQty * percentage) / 100);
    setOrderQty(Math.max(1, newQty));
  };

  // 주문 제출
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // 로그인 상태 확인
    if (!me) {
      // 로그인되지 않은 경우 로그인 페이지로 이동 (현재 경로를 state로 전달)
      navigate('/login', {
        state: {
          from: window.location.pathname + window.location.search,
          message: '주문을 위해 로그인이 필요합니다.',
        },
      });
      return;
    }

    // 로그인된 경우 주문 진행
    const orderData: OrderRequest = {
      stockCode,
      side,
      orderType: 'NORMAL',
      priceType,
      orderPrice: priceType === 'LIMIT' ? orderPrice : undefined,
      orderQty,
    };

    const result = await createOrder(orderData);
    if (result) {
      setOrderQty(1);
      if (priceType === 'MARKET') setOrderPrice(currentPrice);
      onOrderSuccess?.(result);
    }
  };

  // 로그인 상태에 따른 버튼 텍스트 결정
  const getButtonText = () => {
    if (isMeLoading) return '확인 중...';
    if (!me) return '로그인하고 구매 예약하기';
    return isLoading ? '주문 처리 중...' : '구매 예약하기';
  };

  return (
    <div
      className={`flex flex-col rounded-xl border border-gray-200 bg-white shadow-sm ${className}`}
    >
      {/* 헤더 */}
      <div className="border-b border-gray-100 px-4 py-3">
        <h3 className="text-sm font-semibold text-gray-900">주문하기</h3>
      </div>

      {/* 본문 */}
      <form onSubmit={handleSubmit} className="flex-1 space-y-4 p-4">
        {error && (
          <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-600">
            {error.message}
          </div>
        )}

        {/* 매수/매도 토글 */}
        <div className="flex space-x-2">
          <button
            type="button"
            onClick={() => setSide('BUY')}
            className={`flex-1 rounded-md px-4 py-2 text-sm font-medium transition-colors ${
              side === 'BUY'
                ? 'bg-[#F04452] text-white'
                : 'bg-gray-100 text-gray-700'
            }`}
          >
            매수
          </button>
          <button
            type="button"
            onClick={() => setSide('SELL')}
            className={`flex-1 rounded-md px-4 py-2 text-sm font-medium transition-colors ${
              side === 'SELL'
                ? 'bg-[#3182F6] text-white'
                : 'bg-gray-100 text-gray-700'
            }`}
          >
            매도
          </button>
        </div>

        {/* 가격 유형 */}
        <div>
          <label className="mb-1 block text-xs text-gray-500">구매가격</label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPriceType('LIMIT')}
              className={`flex-1 rounded-md px-3 py-2 text-sm font-medium ${
                priceType === 'LIMIT'
                  ? 'bg-[#3182F6] text-white'
                  : 'bg-gray-100 text-gray-700'
              }`}
            >
              지정가
            </button>
            <button
              type="button"
              onClick={() => setPriceType('MARKET')}
              className={`flex-1 rounded-md px-3 py-2 text-sm font-medium ${
                priceType === 'MARKET'
                  ? 'bg-[#3182F6] text-white'
                  : 'bg-gray-100 text-gray-700'
              }`}
            >
              시장가
            </button>
          </div>

          {priceType === 'LIMIT' && (
            <div className="mt-2">
              <div className="relative">
                <input
                  type="number"
                  value={orderPrice}
                  onChange={e => setOrderPrice(Number(e.target.value))}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 pr-10 text-right text-sm focus:ring-2 focus:ring-[#3182F6] focus:outline-none"
                  min={1}
                />
                <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs text-gray-500">
                  원
                </span>
              </div>
            </div>
          )}
        </div>

        {/* 수량 (입력 + 스텝퍼 버튼) */}
        <div>
          <label className="mb-1 block text-xs text-gray-500">
            수량
            {cashBalance?.cashBalance && (
              <span className="ml-2 text-gray-400">
                (최대:{' '}
                {(() => {
                  const currentOrderPrice =
                    priceType === 'LIMIT' ? orderPrice : currentPrice;
                  return currentOrderPrice > 0
                    ? Math.floor(cashBalance.cashBalance / currentOrderPrice)
                    : 0;
                })()}
                주)
              </span>
            )}
          </label>
          <div className="flex gap-1">
            <input
              type="number"
              value={orderQty}
              onChange={e => handleQtyChange(Number(e.target.value))}
              min={1}
              max={(() => {
                if (!cashBalance?.cashBalance) return undefined;
                const currentOrderPrice =
                  priceType === 'LIMIT' ? orderPrice : currentPrice;
                return currentOrderPrice > 0
                  ? Math.floor(cashBalance.cashBalance / currentOrderPrice)
                  : undefined;
              })()}
              className="w-full border border-gray-300 px-3 py-2 text-center text-sm focus:outline-none"
            />
            <button
              type="button"
              onClick={() => handleQtyChange(orderQty + 1)}
              className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm hover:bg-gray-50"
              aria-label="수량 증가"
            >
              +
            </button>
            <button
              type="button"
              onClick={() => handleQtyChange(orderQty - 1)}
              className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm hover:bg-gray-50"
              aria-label="수량 감소"
            >
              −
            </button>
          </div>

          {/* 퍼센트/최대 버튼 */}
          <div className="mt-2 grid grid-cols-4 gap-2">
            {[10, 25, 50].map(p => (
              <button
                key={p}
                type="button"
                onClick={() => handleQtyPercentage(p)}
                className="rounded-md border border-gray-300 bg-white px-2 py-1 text-xs text-gray-700 hover:bg-gray-50"
              >
                {p}%
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleQtyPercentage(100)}
              className="rounded-md border border-gray-300 bg-white px-2 py-1 text-xs text-gray-700 hover:bg-gray-50"
            >
              최대
            </button>
          </div>
        </div>

        {/* 요약 */}
        <div className="rounded-md bg-gray-50 p-3 text-sm">
          <div className="flex justify-between">
            <span>구매가능 금액</span>
            <span className="font-medium">
              {isCashBalanceLoading ? (
                <span className="text-gray-400">로딩 중...</span>
              ) : cashBalanceError ? (
                <span className="text-red-500">조회 실패</span>
              ) : (
                `${(cashBalance?.cashBalance || 0).toLocaleString()}원`
              )}
            </span>
          </div>
          <div className="mt-1 flex justify-between">
            <span>총 주문 금액</span>
            <span className="font-medium">
              {priceType === 'MARKET'
                ? `${(currentPrice * orderQty).toLocaleString()}원 (예상)`
                : `${(orderPrice * orderQty).toLocaleString()}원`}
            </span>
          </div>
        </div>

        {/* 하단 CTA 버튼 */}
        <button
          type="submit"
          disabled={isLoading || orderQty <= 0 || isMeLoading}
          className="w-full rounded-md bg-[#F04452] px-4 py-3 text-sm font-medium text-white hover:bg-[#E03A47] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {getButtonText()}
        </button>
      </form>
    </div>
  );
};

export default OrderForm;
