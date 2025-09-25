import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import {
  OrderFormProps,
  OrderRequest,
  OrderSide,
  PriceType,
} from '@/entities/order/model/types';
import { useCreateOrder } from '@/entities/order/model/hooks';
import { useOrderStore } from '@/shared/store/orderStore';
import { useCashBalance } from '@/entities/user/model/hooks';
import { useHoldings } from '@/entities/asset/model/hooks';
import useUserStore from '@/entities/user/model/useUserStore';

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
  const { nickname } = useUserStore();
  const { data: cashBalance, isLoading: isCashBalanceLoading } =
    useCashBalance();
  const { data: holdings, isLoading: isHoldingsLoading } = useHoldings();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // 전역 상태
  const { orderPrice, setOrderPrice } = useOrderStore();

  // 현재 종목의 보유 수량 조회
  const getCurrentHoldingQty = () => {
    if (!holdings?.Out) return 0;
    const holding = holdings.Out.find(h => h.stockCode === stockCode);
    return holding?.qty || 0;
  };

  // 최대 수량 계산 (매수/매도 구분)
  const getMaxQty = () => {
    if (side === 'BUY') {
      // 매수: 현금 잔고 기준
      if (!cashBalance?.cashBalance) return 0;
      const currentOrderPrice =
        priceType === 'LIMIT' ? orderPrice : currentPrice;
      if (currentOrderPrice <= 0) return 0;
      return Math.floor(cashBalance.cashBalance / currentOrderPrice);
    } else {
      // 매도: 보유 수량 기준
      return getCurrentHoldingQty();
    }
  };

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

  // 가격 변경 시 수량 재계산 (매수/매도 구분)
  useEffect(() => {
    const maxQty = getMaxQty();
    if (maxQty > 0 && orderQty > maxQty) {
      setOrderQty(maxQty);
    }
  }, [
    orderPrice,
    currentPrice,
    priceType,
    side,
    cashBalance?.cashBalance,
    holdings?.Out,
  ]);

  // 수량 조절
  const handleQtyChange = (value: number) => {
    const newQty = Math.max(1, value);
    const maxQty = getMaxQty();

    if (maxQty > 0) {
      setOrderQty(Math.min(newQty, maxQty));
    } else {
      setOrderQty(newQty);
    }
  };

  const handleQtyPercentage = (percentage: number) => {
    const maxQty = getMaxQty();
    if (maxQty <= 0) return;

    const newQty = Math.floor((maxQty * percentage) / 100);
    setOrderQty(Math.max(1, newQty));
  };

  // 주문 제출
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // 로그인 상태 확인
    if (!nickname) {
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
      
      // 주문 성공 후 관련 쿼리 무효화하여 데이터 갱신
      queryClient.invalidateQueries({ queryKey: ['cashBalance'] });
      queryClient.invalidateQueries({ queryKey: ['holdings'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      
      onOrderSuccess?.(result);
    }
  };

  // 로그인 상태와 매수/매도에 따른 버튼 텍스트 결정
  const getButtonText = () => {
    if (isLoading) return '확인 중...';
    if (!nickname) {
      return side === 'BUY'
        ? '로그인하고 구매 주문하기'
        : '로그인하고 매도 주문하기';
    }
    if (isLoading) return '주문 처리 중...';
    return side === 'BUY' ? '구매 주문하기' : '매도 주문하기';
  };

  return (
    <div className={`flex flex-col ${className}`}>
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
            {(() => {
              const maxQty = getMaxQty();
              if (maxQty > 0) {
                return (
                  <span className="ml-2 text-gray-400">(최대: {maxQty}주)</span>
                );
              }
              return null;
            })()}
          </label>
          <div className="flex gap-1">
            <input
              type="number"
              value={orderQty}
              onChange={e => handleQtyChange(Number(e.target.value))}
              min={1}
              max={getMaxQty() || undefined}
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

        {/* 매도 시 보유 수량 안내 */}
        {side === 'SELL' && getCurrentHoldingQty() === 0 && (
          <div className="rounded-md border border-orange-200 bg-orange-50 p-3 text-sm text-orange-700">
            <div className="flex items-center gap-2">
              <span className="text-orange-500">⚠️</span>
              <span>보유하지 않은 종목입니다. 매도할 수 없습니다.</span>
            </div>
          </div>
        )}

        {/* 요약 */}
        <div className="rounded-md bg-gray-50 p-3 text-sm">
          {side === 'BUY' ? (
            <>
              <div className="flex justify-between">
                <span>구매가능 금액</span>
                <span className="font-medium">
                  {isCashBalanceLoading ? (
                    <span className="text-gray-400">로딩 중...</span>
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
            </>
          ) : (
            <>
              <div className="flex justify-between">
                <span>보유 수량</span>
                <span className="font-medium">
                  {isHoldingsLoading ? (
                    <span className="text-gray-400">로딩 중...</span>
                  ) : (
                    `${getCurrentHoldingQty()}주`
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
            </>
          )}
        </div>

        {/* 하단 CTA 버튼 */}
        <button
          type="submit"
          disabled={
            isLoading ||
            orderQty <= 0 ||
            (side === 'SELL' && getCurrentHoldingQty() === 0)
          }
          className={`w-full rounded-md px-4 py-3 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50 ${
            side === 'BUY'
              ? 'bg-[#F04452] hover:bg-[#E03A47]'
              : 'bg-[#3182F6] hover:bg-[#2563EB]'
          }`}
        >
          {getButtonText()}
        </button>
      </form>
    </div>
  );
};

export default OrderForm;
