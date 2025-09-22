/**
 * 마이페이지(투자) 관련 MSW 핸들러들
 */

import { http, HttpResponse } from 'msw';
import { Transaction } from '@/entities/transaction/model/types';

// 더미 거래내역 데이터 생성
const generateTransactions = (): Transaction[] => {
  const baseTime = new Date('2025-09-01').getTime();
  const stockCodes = ['005930', '000660', '035420', '207940', '006400', '051910', '035720', '000270', '005380', '373220'];
  const sides: ('BUY' | 'SELL')[] = ['BUY', 'SELL'];
  const statuses: ('FILLED' | 'PENDING' | 'CANCELLED')[] = ['FILLED', 'PENDING', 'CANCELLED'];
  const priceTypes: ('MARKET' | 'LIMIT')[] = ['MARKET', 'LIMIT'];

  const transactions: Transaction[] = [];
  for (let i = 0; i < 50; i++) {
    const stockCode = stockCodes[i % stockCodes.length];
    const side = sides[i % sides.length];
    const status = statuses[i % statuses.length];
    const priceType = priceTypes[i % priceTypes.length];

    const orderPrice = Math.floor(Math.random() * 100000) + 10000;
    const orderQty = Math.floor(Math.random() * 50) + 1;

    // 2025년 6월부터 9월까지 랜덤 날짜
    const randomDays = Math.floor(Math.random() * (30 * 4)); // 약 4개월치
    const orderTime = baseTime - (randomDays * 24 * 60 * 60 * 1000) - (i * 1000 * 60 * 5); // 5분 간격으로 과거 데이터

    const transaction: Transaction = {
      orderId: 1000000 + i,
      side,
      orderType: 'NORMAL',
      priceType,
      orderPrice,
      orderQty,
      stockCode,
      status,
      orderTime,
    };

    if (status === 'FILLED') {
      transaction.execPrice = orderPrice;
      transaction.execQty = orderQty;
      transaction.execTotPrice = orderPrice * orderQty;
      transaction.execTime = orderTime + Math.floor(Math.random() * 3600000);
    }
    transactions.push(transaction);
  }
  return transactions.sort((a, b) => b.orderTime - a.orderTime);
};

const mockTransactions = generateTransactions();

export const myinvestHandlers = [
  // 거래내역 조회 API
  http.get('*/api/orders', ({ request }) => {
    const url = new URL(request.url);
    const stockCode = url.searchParams.get('stockCode');
    
    let filteredTransactions = mockTransactions;
    if (stockCode) {
      filteredTransactions = mockTransactions.filter(t => t.stockCode === stockCode);
    }

    return HttpResponse.json({
      Out: filteredTransactions
    });
  }),
];
