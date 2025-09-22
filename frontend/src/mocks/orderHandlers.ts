import { http, HttpResponse } from 'msw';
import { OrderRequest, OrderResponse } from '@/entities/order/model/types';

const BASE_URL = process.env.VITE_API_BASE_URL || 'http://localhost:8080';

// 주문 ID 카운터
let orderIdCounter = 100000;

/**
 * 주문 데이터 생성 함수
 */
const generateOrderResponse = (orderData: OrderRequest): OrderResponse => {
  const orderId = ++orderIdCounter;
  const orderTime = Date.now();

  return {
    orderId,
    side: orderData.side,
    orderType: orderData.orderType,
    priceType: orderData.priceType,
    orderPrice:
      orderData.priceType === 'MARKET'
        ? Math.floor(orderData.orderPrice || 80000 + Math.random() * 1000) // 시장가는 예상체결가
        : orderData.orderPrice || 80000,
    orderQty: orderData.orderQty,
    stockCode: orderData.stockCode,
    orderTime,
    status: 'PENDING',
  };
};

export const orderHandlers = [
  // 주문 생성 API
  http.post(`${BASE_URL}/api/orders`, async ({ request }) => {
    try {
      const orderData = (await request.json()) as OrderRequest;

      console.log('MSW 주문 생성 요청:', orderData);

      const orderResponse = generateOrderResponse(orderData);

      console.log('MSW 주문 생성 응답:', orderResponse);

      return HttpResponse.json(orderResponse, { status: 201 });
    } catch (error) {
      console.error('MSW 주문 생성 에러:', error);
      return HttpResponse.json(
        { error: '주문 생성에 실패했습니다.' },
        { status: 400 },
      );
    }
  }),

  // 주문 수정 API
  http.put(`${BASE_URL}/api/orders/:orderId`, async ({ request, params }) => {
    try {
      const { orderId } = params as { orderId: string };
      const modifyData = (await request.json()) as Partial<OrderRequest>;

      console.log('MSW 주문 수정 요청:', { orderId, modifyData });

      // 수정된 주문 응답 생성
      const orderResponse: OrderResponse = {
        orderId: parseInt(orderId),
        side: 'BUY', // 기본값
        orderType: 'NORMAL', // 기본값
        priceType: 'LIMIT', // 기본값
        orderPrice: modifyData.orderPrice || 80000,
        orderQty: modifyData.orderQty || 1,
        stockCode: modifyData.stockCode || '005930',
        orderTime: Date.now(),
        status: 'PENDING',
      };

      console.log('MSW 주문 수정 응답:', orderResponse);

      return HttpResponse.json(orderResponse);
    } catch (error) {
      console.error('MSW 주문 수정 에러:', error);
      return HttpResponse.json(
        { error: '주문 수정에 실패했습니다.' },
        { status: 400 },
      );
    }
  }),

  // 주문 취소 API
  http.delete(`${BASE_URL}/api/orders/:orderId`, async ({ params }) => {
    try {
      const { orderId } = params as { orderId: string };

      console.log('MSW 주문 취소 요청:', { orderId });

      // 취소된 주문 응답 생성
      const orderResponse: OrderResponse = {
        orderId: parseInt(orderId),
        side: 'BUY', // 기본값
        orderType: 'NORMAL', // 기본값
        priceType: 'LIMIT', // 기본값
        orderPrice: 80000, // 기본값
        orderQty: 100, // 기본값
        stockCode: '005930', // 기본값
        orderTime: Date.now(),
        status: 'CANCELLED',
      };

      console.log('MSW 주문 취소 응답:', orderResponse);

      return HttpResponse.json(orderResponse);
    } catch (error) {
      console.error('MSW 주문 취소 에러:', error);
      return HttpResponse.json(
        { error: '주문 취소에 실패했습니다.' },
        { status: 400 },
      );
    }
  }),
];
