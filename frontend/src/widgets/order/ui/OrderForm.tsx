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

const OrderForm: React.FC<OrderFormProps> = ({
  stockCode,
  currentPrice = 0,
  onOrderSuccess,
  className = '',
}) => {
  // 상태
  const [side, setSide] = useState<OrderSide>('BUY');
  const [priceType, setPriceType] = useState<PriceType>('LIMIT');
  const [orderPrice, setOrderPrice] = useState<number>(currentPrice);
  const [orderQty, setOrderQty] = useState<number>(1);

  // 훅
  const { createOrder, isLoading, error } = useCreateOrder();
  const { data: me, isLoading: isMeLoading } = useMe();
  const navigate = useNavigate();

  // 현재가 변동 시 지정가 기본값 갱신
  useEffect(() => {
    if (currentPrice > 0) setOrderPrice(currentPrice);
  }, [currentPrice]);

  // 시장가 선택 시 가격을 현재가로 고정
  useEffect(() => {
    if (priceType === 'MARKET' && currentPrice > 0) {
      setOrderPrice(currentPrice);
    }
  }, [priceType, currentPrice]);

  // 수량 조절
  const handleQtyChange = (value: number) => setOrderQty(Math.max(1, value));

  const handleQtyPercentage = (percentage: number) => {
    const maxAmount = 1_000_000; // 가정치
    const maxQty = currentPrice > 0 ? Math.floor(maxAmount / currentPrice) : 1;
    const newQty = Math.floor((maxQty * percentage) / 100);
    setOrderQty(Math.max(1, newQty));
  };

  // 주문 제출
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // 로그인 상태 확인
    if (!me) {
      // 로그인되지 않은 경우 로그인 페이지로 이동
      navigate('/login');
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

  // 테스트 주문 함수 (로그인 체크 없음)
  const handleTestOrder = async (testSide: OrderSide) => {
    const testOrderData: OrderRequest = {
      stockCode,
      side: testSide,
      orderType: 'NORMAL',
      priceType: priceType, // 현재 선택된 가격 유형 사용
      orderPrice: priceType === 'LIMIT' ? orderPrice : undefined, // 현재 입력된 가격 사용
      orderQty: orderQty, // 현재 입력된 수량 사용
    };

    console.log(`테스트 ${testSide} 주문:`, testOrderData);

    const result = await createOrder(testOrderData);
    if (result) {
      console.log(`${testSide} 주문 성공:`, result);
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

        {/* 로그인 안내 메시지 */}
        {!me && !isMeLoading && (
          <div className="rounded-md border border-blue-200 bg-blue-50 p-3 text-sm text-blue-700">
            로그인 후 주문하실 수 있습니다.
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

        {/* 주문 방법: 수량만 표시 */}
        <div>
          <label className="mb-1 block text-xs text-gray-500">주문방법</label>
          <div className="flex">
            <div className="flex-1 rounded-md bg-gray-100 px-3 py-2 text-center text-sm text-gray-700">
              수량
            </div>
          </div>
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
          <label className="mb-1 block text-xs text-gray-500">수량</label>
          <div className="flex gap-1">
            <input
              type="number"
              value={orderQty}
              onChange={e => setOrderQty(Number(e.target.value))}
              min={1}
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
            <span className="font-medium">0원</span>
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

        {/* 테스트 주문 버튼들 */}
        <div className="border-t border-gray-100 pt-4">
          <p className="mb-2 text-xs text-gray-500">테스트 주문</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleTestOrder('BUY')}
              disabled={isLoading || isMeLoading}
              className="rounded-md bg-[#F04452] px-3 py-2 text-xs font-medium text-white hover:bg-[#E03A47] disabled:cursor-not-allowed disabled:opacity-50"
            >
              테스트 매수
            </button>
            <button
              type="button"
              onClick={() => handleTestOrder('SELL')}
              disabled={isLoading || isMeLoading}
              className="rounded-md bg-[#3182F6] px-3 py-2 text-xs font-medium text-white hover:bg-[#2563EB] disabled:cursor-not-allowed disabled:opacity-50"
            >
              테스트 매도
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default OrderForm;
