import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { orderHandlers } from './orderHandlers';
import { OrderRequest } from '@/entities/order/model/types';

// MSW 서버 설정
const server = setupServer(...orderHandlers);

// 테스트 전후 서버 설정
beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('Order Handlers', () => {
  const BASE_URL = process.env.VITE_API_BASE_URL || 'http://localhost:8080';

  describe('POST /api/orders - 주문 생성', () => {
    const orderData: OrderRequest = {
      stockCode: '005930',
      side: 'BUY',
      orderType: 'NORMAL',
      priceType: 'LIMIT',
      orderPrice: 75000,
      orderQty: 10,
    };

    it('주문 생성 성공 시 201 상태와 주문 정보를 반환한다', async () => {
      const response = await fetch(`${BASE_URL}/api/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });

      expect(response.status).toBe(201);

      const result = await response.json();
      expect(result).toMatchObject({
        side: 'BUY',
        orderType: 'NORMAL',
        priceType: 'LIMIT',
        orderPrice: 75000,
        orderQty: 10,
        stockCode: '005930',
        status: 'PENDING',
      });
      expect(result.orderId).toBeDefined();
      expect(result.orderTime).toBeDefined();
    });

    it('잘못된 요청 데이터 시 400 상태를 반환한다', async () => {
      const invalidData = { invalid: 'data' };

      const response = await fetch(`${BASE_URL}/api/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(invalidData),
      });

      expect(response.status).toBe(400);

      const result = await response.json();
      expect(result.error).toBe('필수 필드가 누락되었습니다.');
    });
  });

  describe('GET /api/orders - 주문 내역 조회', () => {
    it('전체 주문 내역을 조회한다', async () => {
      const response = await fetch(`${BASE_URL}/api/orders`);

      expect(response.status).toBe(200);

      const result = await response.json();
      expect(result).toHaveProperty('Out');
      expect(Array.isArray(result.Out)).toBe(true);
      expect(result.Out.length).toBeGreaterThan(0);
    });

    it('특정 종목의 주문 내역을 조회한다', async () => {
      const response = await fetch(`${BASE_URL}/api/orders?stockCode=005930`);

      expect(response.status).toBe(200);

      const result = await response.json();
      expect(result).toHaveProperty('Out');
      expect(Array.isArray(result.Out)).toBe(true);

      // 모든 주문이 해당 종목인지 확인
      result.Out.forEach((order: any) => {
        expect(order.stockCode).toBe('005930');
      });
    });

    it('존재하지 않는 종목의 주문 내역은 빈 배열을 반환한다', async () => {
      const response = await fetch(`${BASE_URL}/api/orders?stockCode=999999`);

      expect(response.status).toBe(200);

      const result = await response.json();
      expect(result.Out).toEqual([]);
    });
  });

  describe('DELETE /api/orders/:orderId - 주문 취소', () => {
    it('PENDING 상태의 주문을 성공적으로 취소한다', async () => {
      // 먼저 주문 내역을 조회하여 PENDING 상태의 주문을 찾는다
      const historyResponse = await fetch(`${BASE_URL}/api/orders`);
      const historyResult = await historyResponse.json();

      const pendingOrder = historyResult.Out.find(
        (order: any) => order.status === 'PENDING',
      );
      expect(pendingOrder).toBeDefined();

      const response = await fetch(
        `${BASE_URL}/api/orders/${pendingOrder.orderId}`,
        {
          method: 'DELETE',
        },
      );

      expect(response.status).toBe(200);

      const result = await response.json();
      expect(result).toMatchObject({
        orderId: pendingOrder.orderId,
        side: pendingOrder.side,
        orderType: pendingOrder.orderType,
        priceType: pendingOrder.priceType,
        orderPrice: pendingOrder.orderPrice,
        orderQty: pendingOrder.orderQty,
        stockCode: pendingOrder.stockCode,
        status: 'CANCELLED',
        orderTime: pendingOrder.orderTime,
      });
    });

    it('존재하지 않는 주문 취소 시 404 상태를 반환한다', async () => {
      const response = await fetch(`${BASE_URL}/api/orders/999999`, {
        method: 'DELETE',
      });

      expect(response.status).toBe(404);

      const result = await response.json();
      expect(result.error).toBe('주문을 찾을 수 없습니다.');
    });

    it('이미 체결된 주문 취소 시 400 상태를 반환한다', async () => {
      // 먼저 주문 내역을 조회하여 FILLED 상태의 주문을 찾는다
      const historyResponse = await fetch(`${BASE_URL}/api/orders`);
      const historyResult = await historyResponse.json();

      const filledOrder = historyResult.Out.find(
        (order: any) => order.status === 'FILLED',
      );
      expect(filledOrder).toBeDefined();

      const response = await fetch(
        `${BASE_URL}/api/orders/${filledOrder.orderId}`,
        {
          method: 'DELETE',
        },
      );

      expect(response.status).toBe(400);

      const result = await response.json();
      expect(result.error).toBe('취소할 수 없는 주문입니다.');
    });

    it('이미 취소된 주문 취소 시 400 상태를 반환한다', async () => {
      // 먼저 주문 내역을 조회하여 CANCELLED 상태의 주문을 찾는다
      const historyResponse = await fetch(`${BASE_URL}/api/orders`);
      const historyResult = await historyResponse.json();

      const cancelledOrder = historyResult.Out.find(
        (order: any) => order.status === 'CANCELLED',
      );
      expect(cancelledOrder).toBeDefined();

      const response = await fetch(
        `${BASE_URL}/api/orders/${cancelledOrder.orderId}`,
        {
          method: 'DELETE',
        },
      );

      expect(response.status).toBe(400);

      const result = await response.json();
      expect(result.error).toBe('취소할 수 없는 주문입니다.');
    });
  });

  describe('PUT /api/orders/:orderId - 주문 수정', () => {
    it('주문 수정 성공 시 수정된 주문 정보를 반환한다', async () => {
      const modifyData = {
        orderPrice: 76000,
        orderQty: 15,
      };

      const response = await fetch(`${BASE_URL}/api/orders/123456`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(modifyData),
      });

      expect(response.status).toBe(200);

      const result = await response.json();
      expect(result).toMatchObject({
        orderId: 123456,
        orderPrice: 76000,
        orderQty: 15,
      });
    });

    it('잘못된 수정 데이터 시 400 상태를 반환한다', async () => {
      const invalidData = { invalid: 'data' };

      const response = await fetch(`${BASE_URL}/api/orders/123456`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(invalidData),
      });

      expect(response.status).toBe(400);

      const result = await response.json();
      expect(result.error).toBe('주문가와 주문수량은 필수입니다.');
    });
  });

  describe('주문 생성 후 내역 반영', () => {
    it('새 주문 생성 시 주문 내역에 반영된다', async () => {
      // 주문 생성 전 내역 조회
      const beforeResponse = await fetch(`${BASE_URL}/api/orders`);
      const beforeResult = await beforeResponse.json();
      const beforeCount = beforeResult.Out.length;

      // 새 주문 생성
      const orderData: OrderRequest = {
        stockCode: '005930',
        side: 'BUY',
        orderType: 'NORMAL',
        priceType: 'LIMIT',
        orderPrice: 80000,
        orderQty: 5,
      };

      await fetch(`${BASE_URL}/api/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });

      // 주문 생성 후 내역 조회
      const afterResponse = await fetch(`${BASE_URL}/api/orders`);
      const afterResult = await afterResponse.json();
      const afterCount = afterResult.Out.length;

      expect(afterCount).toBe(beforeCount + 1);

      // 새로 생성된 주문이 맨 앞에 있는지 확인 (최신 순 정렬)
      const latestOrder = afterResult.Out[0];
      expect(latestOrder).toMatchObject({
        side: 'BUY',
        orderType: 'NORMAL',
        priceType: 'LIMIT',
        orderPrice: 80000,
        orderQty: 5,
        stockCode: '005930',
        status: 'PENDING',
      });
    });
  });

  describe('주문 취소 후 내역 반영', () => {
    it('주문 취소 시 주문 내역의 상태가 업데이트된다', async () => {
      // PENDING 상태의 주문 찾기
      const historyResponse = await fetch(`${BASE_URL}/api/orders`);
      const historyResult = await historyResponse.json();

      const pendingOrder = historyResult.Out.find(
        (order: any) => order.status === 'PENDING',
      );
      expect(pendingOrder).toBeDefined();

      // 주문 취소
      await fetch(`${BASE_URL}/api/orders/${pendingOrder.orderId}`, {
        method: 'DELETE',
      });

      // 취소 후 내역 조회
      const afterResponse = await fetch(`${BASE_URL}/api/orders`);
      const afterResult = await afterResponse.json();

      const cancelledOrder = afterResult.Out.find(
        (order: any) => order.orderId === pendingOrder.orderId,
      );
      expect(cancelledOrder.status).toBe('CANCELLED');
    });
  });
});
