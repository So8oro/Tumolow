import { http, HttpResponse } from 'msw';
import {
  OrderRequest,
  OrderResponse,
  OrderHistoryItem,
  OrderHistoryResponse,
} from '@/entities/order/model/types';

const BASE_URL = process.env.VITE_API_BASE_URL || 'http://localhost:8080';

// 주문 ID 카운터
let orderIdCounter = 100000;

// 주문 내역 목업 데이터
const mockOrderHistory: OrderHistoryItem[] = [
  {
    orderId: 100001,
    side: 'BUY',
    orderType: 'NORMAL',
    priceType: 'LIMIT',
    orderPrice: 75000,
    orderQty: 10,
    stockCode: '005930',
    status: 'FILLED',
    execPrice: 75000,
    execQty: 10,
    execTotPrice: 750000,
    orderTime: Date.now() - 86400000, // 1일 전
    execTime: Date.now() - 86350000, // 1일 전 + 5분
  },
  {
    orderId: 100002,
    side: 'SELL',
    orderType: 'NORMAL',
    priceType: 'MARKET',
    orderPrice: 76000,
    orderQty: 5,
    stockCode: '005930',
    status: 'FILLED',
    execPrice: 75950,
    execQty: 5,
    execTotPrice: 379750,
    orderTime: Date.now() - 172800000, // 2일 전
    execTime: Date.now() - 172795000, // 2일 전 + 5분
  },
  {
    orderId: 100003,
    side: 'BUY',
    orderType: 'NORMAL',
    priceType: 'LIMIT',
    orderPrice: 74000,
    orderQty: 20,
    stockCode: '005930',
    status: 'PENDING',
    orderTime: Date.now() - 3600000, // 1시간 전
  },
  {
    orderId: 100004,
    side: 'SELL',
    orderType: 'NORMAL',
    priceType: 'LIMIT',
    orderPrice: 78000,
    orderQty: 15,
    stockCode: '000660',
    status: 'CANCELLED',
    orderTime: Date.now() - 259200000, // 3일 전
  },
  {
    orderId: 100005,
    side: 'BUY',
    orderType: 'NORMAL',
    priceType: 'LIMIT',
    orderPrice: 73000,
    orderQty: 8,
    stockCode: '000660',
    status: 'FILLED',
    execPrice: 73000,
    execQty: 8,
    execTotPrice: 584000,
    orderTime: Date.now() - 432000000, // 5일 전
    execTime: Date.now() - 431500000, // 5일 전 + 5분
  },
  {
    orderId: 100006,
    side: 'SELL',
    orderType: 'NORMAL',
    priceType: 'MARKET',
    orderPrice: 77000,
    orderQty: 12,
    stockCode: '003030',
    status: 'FILLED',
    execPrice: 76950,
    execQty: 12,
    execTotPrice: 923400,
    orderTime: Date.now() - 604800000, // 7일 전
    execTime: Date.now() - 604795000, // 7일 전 + 5분
  },
  {
    orderId: 100007,
    side: 'BUY',
    orderType: 'NORMAL',
    priceType: 'LIMIT',
    orderPrice: 72000,
    orderQty: 30,
    stockCode: '003030',
    status: 'PENDING',
    orderTime: Date.now() - 1800000, // 30분 전
  },
  // 시장가 대기 주문들 추가
  {
    orderId: 100008,
    side: 'BUY',
    orderType: 'NORMAL',
    priceType: 'MARKET',
    orderPrice: 0, // 시장가는 가격이 0 (UI에서 "시장가"로 표시)
    orderQty: 15,
    stockCode: '005930',
    status: 'PENDING',
    orderTime: Date.now() - 900000, // 15분 전
  },
  {
    orderId: 100009,
    side: 'BUY',
    orderType: 'NORMAL',
    priceType: 'MARKET',
    orderPrice: 0,
    orderQty: 25,
    stockCode: '000660',
    status: 'PENDING',
    orderTime: Date.now() - 600000, // 10분 전
  },
  {
    orderId: 100010,
    side: 'SELL',
    orderType: 'NORMAL',
    priceType: 'MARKET',
    orderPrice: 0,
    orderQty: 8,
    stockCode: '035420',
    status: 'PENDING',
    orderTime: Date.now() - 300000, // 5분 전
  },
  {
    orderId: 100011,
    side: 'BUY',
    orderType: 'NORMAL',
    priceType: 'MARKET',
    orderPrice: 0,
    orderQty: 20,
    stockCode: '207940',
    status: 'PENDING',
    orderTime: Date.now() - 120000, // 2분 전
  },
  {
    orderId: 100012,
    side: 'BUY',
    orderType: 'NORMAL',
    priceType: 'MARKET',
    orderPrice: 0,
    orderQty: 12,
    stockCode: '006400',
    status: 'PENDING',
    orderTime: Date.now() - 60000, // 1분 전
  },
  // 하나금융지주(086790) 10번 1주씩 매수 주문들
  {
    orderId: 100013,
    side: 'BUY',
    orderType: 'NORMAL',
    priceType: 'LIMIT',
    orderPrice: 45000,
    orderQty: 1,
    stockCode: '086790',
    status: 'FILLED',
    execPrice: 45000,
    execQty: 1,
    execTotPrice: 45000,
    orderTime: Date.now() - 86400000 * 10, // 10일 전
    execTime: Date.now() - 86400000 * 10 + 300000, // 10일 전 + 5분
  },
  {
    orderId: 100014,
    side: 'BUY',
    orderType: 'NORMAL',
    priceType: 'LIMIT',
    orderPrice: 45200,
    orderQty: 1,
    stockCode: '086790',
    status: 'FILLED',
    execPrice: 45200,
    execQty: 1,
    execTotPrice: 45200,
    orderTime: Date.now() - 86400000 * 9, // 9일 전
    execTime: Date.now() - 86400000 * 9 + 300000, // 9일 전 + 5분
  },
  {
    orderId: 100015,
    side: 'BUY',
    orderType: 'NORMAL',
    priceType: 'LIMIT',
    orderPrice: 44800,
    orderQty: 1,
    stockCode: '086790',
    status: 'FILLED',
    execPrice: 44800,
    execQty: 1,
    execTotPrice: 44800,
    orderTime: Date.now() - 86400000 * 8, // 8일 전
    execTime: Date.now() - 86400000 * 8 + 300000, // 8일 전 + 5분
  },
  {
    orderId: 100016,
    side: 'BUY',
    orderType: 'NORMAL',
    priceType: 'LIMIT',
    orderPrice: 45100,
    orderQty: 1,
    stockCode: '086790',
    status: 'FILLED',
    execPrice: 45100,
    execQty: 1,
    execTotPrice: 45100,
    orderTime: Date.now() - 86400000 * 7, // 7일 전
    execTime: Date.now() - 86400000 * 7 + 300000, // 7일 전 + 5분
  },
  {
    orderId: 100017,
    side: 'BUY',
    orderType: 'NORMAL',
    priceType: 'LIMIT',
    orderPrice: 45300,
    orderQty: 1,
    stockCode: '086790',
    status: 'FILLED',
    execPrice: 45300,
    execQty: 1,
    execTotPrice: 45300,
    orderTime: Date.now() - 86400000 * 6, // 6일 전
    execTime: Date.now() - 86400000 * 6 + 300000, // 6일 전 + 5분
  },
  {
    orderId: 100018,
    side: 'BUY',
    orderType: 'NORMAL',
    priceType: 'LIMIT',
    orderPrice: 44900,
    orderQty: 1,
    stockCode: '086790',
    status: 'FILLED',
    execPrice: 44900,
    execQty: 1,
    execTotPrice: 44900,
    orderTime: Date.now() - 86400000 * 5, // 5일 전
    execTime: Date.now() - 86400000 * 5 + 300000, // 5일 전 + 5분
  },
  {
    orderId: 100019,
    side: 'BUY',
    orderType: 'NORMAL',
    priceType: 'LIMIT',
    orderPrice: 45400,
    orderQty: 1,
    stockCode: '086790',
    status: 'FILLED',
    execPrice: 45400,
    execQty: 1,
    execTotPrice: 45400,
    orderTime: Date.now() - 86400000 * 4, // 4일 전
    execTime: Date.now() - 86400000 * 4 + 300000, // 4일 전 + 5분
  },
  {
    orderId: 100020,
    side: 'BUY',
    orderType: 'NORMAL',
    priceType: 'LIMIT',
    orderPrice: 45050,
    orderQty: 1,
    stockCode: '086790',
    status: 'FILLED',
    execPrice: 45050,
    execQty: 1,
    execTotPrice: 45050,
    orderTime: Date.now() - 86400000 * 3, // 3일 전
    execTime: Date.now() - 86400000 * 3 + 300000, // 3일 전 + 5분
  },
  {
    orderId: 100021,
    side: 'BUY',
    orderType: 'NORMAL',
    priceType: 'LIMIT',
    orderPrice: 45250,
    orderQty: 1,
    stockCode: '086790',
    status: 'FILLED',
    execPrice: 45250,
    execQty: 1,
    execTotPrice: 45250,
    orderTime: Date.now() - 86400000 * 2, // 2일 전
    execTime: Date.now() - 86400000 * 2 + 300000, // 2일 전 + 5분
  },
  {
    orderId: 100022,
    side: 'BUY',
    orderType: 'NORMAL',
    priceType: 'LIMIT',
    orderPrice: 45150,
    orderQty: 1,
    stockCode: '086790',
    status: 'FILLED',
    execPrice: 45150,
    execQty: 1,
    execTotPrice: 45150,
    orderTime: Date.now() - 86400000, // 1일 전
    execTime: Date.now() - 86400000 + 300000, // 1일 전 + 5분
  },
];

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

      // 필수 필드 검증
      if (
        !orderData.stockCode ||
        !orderData.side ||
        !orderData.orderType ||
        !orderData.priceType ||
        !orderData.orderQty
      ) {
        return HttpResponse.json(
          { error: '필수 필드가 누락되었습니다.' },
          { status: 400 },
        );
      }

      console.log('MSW 주문 생성 요청:', orderData);

      const orderResponse = generateOrderResponse(orderData);

      // 목업 데이터에 새 주문 추가
      const newOrderHistoryItem: OrderHistoryItem = {
        orderId: orderResponse.orderId,
        side: orderResponse.side,
        orderType: orderResponse.orderType,
        priceType: orderResponse.priceType,
        orderPrice: orderResponse.orderPrice,
        orderQty: orderResponse.orderQty,
        stockCode: orderResponse.stockCode,
        status: orderResponse.status || 'PENDING',
        orderTime: orderResponse.orderTime,
      };

      mockOrderHistory.unshift(newOrderHistoryItem); // 최신 주문을 맨 앞에 추가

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

      // 필수 필드 검증
      if (!modifyData.orderPrice || !modifyData.orderQty) {
        return HttpResponse.json(
          { error: '주문가와 주문수량은 필수입니다.' },
          { status: 400 },
        );
      }

      console.log('MSW 주문 수정 요청:', { orderId, modifyData });

      // 수정된 주문 응답 생성
      const orderResponse: OrderResponse = {
        orderId: parseInt(orderId),
        side: 'BUY', // 기본값
        orderType: 'NORMAL', // 기본값
        priceType: 'LIMIT', // 기본값
        orderPrice: modifyData.orderPrice,
        orderQty: modifyData.orderQty,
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

      // 목업 데이터에서 해당 주문을 찾기
      const orderIndex = mockOrderHistory.findIndex(
        order => order.orderId === parseInt(orderId),
      );

      if (orderIndex === -1) {
        console.error('MSW 주문 취소 에러: 주문을 찾을 수 없음', { orderId });
        return HttpResponse.json(
          { error: '주문을 찾을 수 없습니다.' },
          { status: 404 },
        );
      }

      const originalOrder = mockOrderHistory[orderIndex];

      // PENDING 상태가 아닌 주문은 취소할 수 없음
      if (originalOrder.status !== 'PENDING') {
        console.error('MSW 주문 취소 에러: 취소할 수 없는 주문 상태', {
          orderId,
          status: originalOrder.status,
        });
        return HttpResponse.json(
          { error: '취소할 수 없는 주문입니다.' },
          { status: 400 },
        );
      }

      // 목업 데이터에서 해당 주문의 상태를 CANCELLED로 변경
      mockOrderHistory[orderIndex].status = 'CANCELLED';

      // 취소된 주문 응답 생성 (원본 주문 데이터 기반)
      const orderResponse: OrderResponse = {
        orderId: originalOrder.orderId,
        side: originalOrder.side,
        orderType: originalOrder.orderType,
        priceType: originalOrder.priceType,
        orderPrice: originalOrder.orderPrice,
        orderQty: originalOrder.orderQty,
        stockCode: originalOrder.stockCode,
        status: 'CANCELLED',
        orderTime: originalOrder.orderTime,
      };

      console.log('MSW 주문 취소 응답:', orderResponse);

      return HttpResponse.json(orderResponse);
    } catch (error) {
      console.error('MSW 주문 취소 에러:', error);
      return HttpResponse.json(
        { error: '주문 취소에 실패했습니다.' },
        { status: 500 },
      );
    }
  }),

  // 주문 내역 조회 API
  http.get(`${BASE_URL}/api/orders`, async ({ request }) => {
    try {
      const url = new URL(request.url);
      const stockCode = url.searchParams.get('stockCode');

      console.log('MSW 주문 내역 조회 요청:', { stockCode });

      // stockCode가 있으면 해당 종목만 필터링, 없으면 전체 조회
      let filteredOrders = mockOrderHistory;
      if (stockCode) {
        filteredOrders = mockOrderHistory.filter(
          order => order.stockCode === stockCode,
        );
      }

      // 최신 순으로 정렬 (orderTime 기준 내림차순)
      filteredOrders.sort((a, b) => b.orderTime - a.orderTime);

      const response: OrderHistoryResponse = {
        Out: filteredOrders,
      };

      console.log('MSW 주문 내역 조회 응답:', response);

      return HttpResponse.json(response);
    } catch (error) {
      console.error('MSW 주문 내역 조회 에러:', error);
      return HttpResponse.json(
        { error: '주문 내역 조회에 실패했습니다.' },
        { status: 400 },
      );
    }
  }),
];
