// 예수금 조회 API 응답 타입
export interface CashBalanceResponse {
  cashBalance: number;
}

// 보유종목 API 응답 타입
export interface HoldingsResponse {
  Out: HoldingItem[];
}

export interface HoldingItem {
  stockCode: string;
  price: number;
  avgPrice: number;
  qty: number;
  changePercent: number;
}

// 주식코드를 주식명으로 변환하는 함수
export const getStockName = (stockCode: string): string => {
  const stockNameMap: Record<string, string> = {
    "005930": "삼성전자",
    "051910": "LG화학",
    "035420": "NAVER",
    "000660": "SK하이닉스",
    "005380": "현대차",
    "066570": "LG전자",
    "005490": "포스코",
    "105560": "KB금융",
    "055550": "신한지주",
    "086790": "하나금융",
    "017670": "SK텔레콤",
    "033780": "KT&G",
    "097950": "CJ제일제당",
    "090430": "아모레퍼시픽",
    "035720": "카카오",
    // 마이너스 수익률 종목들
    "000270": "기아",
    "003550": "LG",
    "006400": "삼성SDI",
    "012330": "현대모비스",
    "015760": "한국전력",
  };
  
  return stockNameMap[stockCode] || stockCode;
};
