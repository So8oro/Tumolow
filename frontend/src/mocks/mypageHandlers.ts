import { http, HttpResponse } from 'msw';
import { BASE_URL } from '@mocks/constants';

// 사용자별 Mock 데이터 생성 (mypageHandlers.ts 내부에서 정의)
const generateUserPortfolio = (userId: string) => {
  // 사용자 ID를 기반으로 시드 생성
  const seed = userId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  
  // 시드 기반 랜덤 함수
  const seededRandom = (seed: number) => {
    const x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
  };

  // 사용자별 다른 종목 조합 생성
  const allStocks = [
    { stockCode: "005930", name: "삼성전자", basePrice: 75000 },
    { stockCode: "051910", name: "LG화학", basePrice: 450000 },
    { stockCode: "035420", name: "네이버", basePrice: 180000 },
    { stockCode: "000270", name: "기아", basePrice: 85000 },
    { stockCode: "003550", name: "한국투자증권", basePrice: 95000 },
    { stockCode: "207940", name: "삼성바이오로직스", basePrice: 320000 },
    { stockCode: "006400", name: "삼성SDI", basePrice: 120000 },
    { stockCode: "068270", name: "셀트리온", basePrice: 85000 },
    { stockCode: "000660", name: "SK하이닉스", basePrice: 45000 },
    { stockCode: "035720", name: "카카오", basePrice: 280000 },
    { stockCode: "005380", name: "현대차", basePrice: 195000 },
    { stockCode: "373220", name: "LG에너지솔루션", basePrice: 426000 },
    { stockCode: "005490", name: "POSCO홀딩스", basePrice: 385000 },
    { stockCode: "105560", name: "KB금융", basePrice: 52000 },
    { stockCode: "055550", name: "신한지주", basePrice: 38500 },
  ];

  // 사용자별 5-10개 종목 랜덤 선택
  const numStocks = Math.floor(seededRandom(seed) * 6) + 5; // 5-10개
  const selectedStocks: Array<{ stockCode: string; name: string; basePrice: number }> = [];
  
  for (let i = 0; i < numStocks; i++) {
    const randomIndex = Math.floor(seededRandom(seed + i) * allStocks.length);
    const stock = allStocks[randomIndex];
    
    // 중복 제거
    if (!selectedStocks.find(s => s.stockCode === stock.stockCode)) {
      selectedStocks.push(stock);
    }
  }

  // 보유종목 데이터 생성
  const holdings = selectedStocks.map((stock, index) => {
    const avgPrice = Math.round(stock.basePrice * (0.8 + seededRandom(seed + index) * 0.4)); // ±20% 변동
    const currentPrice = Math.round(avgPrice * (0.9 + seededRandom(seed + index + 100) * 0.2)); // ±10% 변동
    const qty = Math.floor(seededRandom(seed + index + 200) * 20) + 1; // 1-20주
    const changePercent = ((currentPrice - avgPrice) / avgPrice) * 100;

    return {
      stockCode: stock.stockCode,
      price: currentPrice,
      avgPrice: avgPrice,
      qty: qty,
      changePercent: parseFloat(changePercent.toFixed(1)),
    };
  });

  // 예수금도 사용자별로 다르게 설정
  const cashBalance = Math.floor(seededRandom(seed + 1000) * 10000000) + 1000000; // 100만원~1100만원

  return {
    cashBalance,
    holdings,
  };
};

// 사용자 ID 추출 함수 (쿠키에서)
const getUserIdFromRequest = (request: Request): string => {
  const cookieHeader = request.headers.get('cookie');
  if (!cookieHeader) return 'default';
  
  // 쿠키에서 사용자 ID 추출
  const cookies = cookieHeader.split(';').reduce((acc, cookie) => {
    const [key, value] = cookie.trim().split('=');
    acc[key] = value;
    return acc;
  }, {} as Record<string, string>);
  
  // 사용자 ID 반환 (없으면 기본값)
  return cookies.userId || cookies.username || 'default';
};

// 동적 가격 생성 함수 (사용자별 데이터 기반)
const generateDynamicHoldings = (userId: string) => {
  const userPortfolio = generateUserPortfolio(userId);
  
  return userPortfolio.holdings.map((stock: any) => {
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
  // 예수금 조회 - 사용자별 데이터
  http.get(`${BASE_URL}/api/my/cashBalance`, ({ request }) => {
    const userId = getUserIdFromRequest(request);
    const userPortfolio = generateUserPortfolio(userId);
    
    return HttpResponse.json({
      cashBalance: userPortfolio.cashBalance
    });
  }),

  // 보유종목 조회 (동적 가격) - 사용자별 데이터
  http.get(`${BASE_URL}/api/my/holdings/`, ({ request }) => {
    const userId = getUserIdFromRequest(request);
    const dynamicHoldings = generateDynamicHoldings(userId);
    
    return HttpResponse.json({
      Out: dynamicHoldings
    });
  }),
];
