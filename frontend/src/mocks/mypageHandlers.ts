import { http, HttpResponse } from 'msw';
import { BASE_URL } from '@mocks/constants';
import { mockCashBalanceMSW, mockHoldingsMSW } from '@/widgets/mypage/model/mockData';

// 동적 가격 생성 함수
const generateDynamicHoldings = () => {
  return mockHoldingsMSW.map(stock => {
    // 기본 가격에서 ±5% 범위로 랜덤 변동
    const basePrice = stock.avgPrice;
    const variation = (Math.random() - 0.5) * 0.1; // -5% ~ +5%
    const newPrice = Math.round(basePrice * (1 + variation));
    const changePercent = ((newPrice - stock.avgPrice) / stock.avgPrice) * 100;
    
    return {
      ...stock,
      price: newPrice,
      changePercent: parseFloat(changePercent.toFixed(1))
    };
  });
};

export const mypageHandlers = [
  // 예수금 조회 (1.5초 지연)
  http.get(`${BASE_URL}/api/my/cashBalance`, async () => {
    await new Promise(resolve => setTimeout(resolve, 1500)); // 1.5초 지연
    return HttpResponse.json(mockCashBalanceMSW);
  }),

  // 보유종목 조회 (동적 가격, 2초 지연)
  http.get(`${BASE_URL}/api/my/holdings/`, async () => {
    await new Promise(resolve => setTimeout(resolve, 2000)); // 2초 지연
    return HttpResponse.json({
      Out: generateDynamicHoldings()
    });
  }),
];
