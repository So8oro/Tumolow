// 거래내역 목업 데이터 (더 많은 데이터 생성)
const generateTransactionHistory = () => {
  const stocks = ["삼성전자", "LG화학", "NAVER", "카카오", "SK하이닉스", "현대차", "LG전자", "포스코", "KB금융", "신한지주", "하나금융", "SK텔레콤", "KT&G", "CJ제일제당", "아모레퍼시픽"];
  const types = ["매수", "매도"];
  const statuses = ["체결", "취소", "미체결"];
  const history = [];

  for (let i = 0; i < 50; i++) {
    const stock = stocks[Math.floor(Math.random() * stocks.length)];
    const type = types[Math.floor(Math.random() * types.length)];
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const quantity = Math.floor(Math.random() * 50) + 1;
    const price = Math.floor(Math.random() * 500000) + 10000;
    const total = quantity * price;
    
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 30));
    date.setHours(Math.floor(Math.random() * 24), Math.floor(Math.random() * 60), 0, 0);
    
    history.push({
      date: date.toISOString().slice(0, 19).replace('T', ' '),
      type,
      stock,
      quantity,
      price,
      total,
      status
    });
  }
  
  return history.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};

export const mockTransactionHistory = generateTransactionHistory();

// 자산 정보 목업 데이터
export const mockAssetsData = {
  accountNumber: "투모로우 177-01-075884",
  totalAssets: 18200000,
  todayChange: 142000,
  todayChangePercent: 2.3,
  stockValue: 17200000,
  stockChange: 142000,
  stockChangePercent: 2.7,
  deposit: 1000000,
};

// 보유 종목 목업 데이터 (더 많은 데이터 생성)
const generateHoldings = () => {
  const stocks = [
    { name: "삼성전자", basePrice: 71000 },
    { name: "LG화학", basePrice: 420000 },
    { name: "NAVER", basePrice: 180000 },
    { name: "SK하이닉스", basePrice: 95000 },
    { name: "현대차", basePrice: 250000 },
    { name: "LG전자", basePrice: 120000 },
    { name: "포스코", basePrice: 380000 },
    { name: "KB금융", basePrice: 45000 },
    { name: "신한지주", basePrice: 35000 },
    { name: "하나금융", basePrice: 40000 },
    { name: "SK텔레콤", basePrice: 55000 },
    { name: "KT&G", basePrice: 85000 },
    { name: "CJ제일제당", basePrice: 320000 },
    { name: "아모레퍼시픽", basePrice: 120000 },
    { name: "카카오", basePrice: 52000 },
    { name: "네이버", basePrice: 180000 },
    { name: "쿠팡", basePrice: 45000 },
    { name: "배달의민족", basePrice: 180000 },
    { name: "토스", basePrice: 25000 },
    { name: "당근마켓", basePrice: 15000 }
  ];
  
  return stocks.map(stock => {
    const shares = Math.floor(Math.random() * 100) + 1;
    const price = stock.basePrice + Math.floor(Math.random() * 10000) - 5000;
    const changePercent = (Math.random() * 6 - 3).toFixed(1);
    const change = `${parseFloat(changePercent) >= 0 ? '+' : ''}${changePercent}%`;
    
    return {
      name: stock.name,
      shares,
      price,
      change,
      value: shares * price
    };
  });
};

export const mockHoldings = generateHoldings();

// MSW용 보유종목 데이터 (주식코드 형식)
export const mockHoldingsMSW = [
  { stockCode: "005930", price: 71000, avgPrice: 67500, qty: 50, changePercent: 5.2 },
  { stockCode: "051910", price: 420000, avgPrice: 399000, qty: 20, changePercent: 5.3 },
  { stockCode: "035420", price: 180000, avgPrice: 171000, qty: 30, changePercent: 5.3 },
  { stockCode: "000660", price: 95000, avgPrice: 90250, qty: 15, changePercent: 5.3 },
  { stockCode: "005380", price: 250000, avgPrice: 237500, qty: 10, changePercent: 5.3 },
  { stockCode: "066570", price: 120000, avgPrice: 114000, qty: 25, changePercent: 5.3 },
  { stockCode: "005490", price: 380000, avgPrice: 361000, qty: 8, changePercent: 5.3 },
  { stockCode: "105560", price: 45000, avgPrice: 42750, qty: 40, changePercent: 5.3 },
  { stockCode: "055550", price: 35000, avgPrice: 33250, qty: 60, changePercent: 5.3 },
  { stockCode: "086790", price: 40000, avgPrice: 38000, qty: 35, changePercent: 5.3 },
  { stockCode: "017670", price: 55000, avgPrice: 52250, qty: 45, changePercent: 5.3 },
  { stockCode: "033780", price: 85000, avgPrice: 80750, qty: 20, changePercent: 5.3 },
  { stockCode: "097950", price: 320000, avgPrice: 304000, qty: 12, changePercent: 5.3 },
  { stockCode: "090430", price: 120000, avgPrice: 114000, qty: 18, changePercent: 5.3 },
  { stockCode: "035720", price: 52000, avgPrice: 49400, qty: 80, changePercent: 5.3 },
  // 마이너스 수익률 종목들 추가
  { stockCode: "000270", price: 45000, avgPrice: 50000, qty: 30, changePercent: -10.0 },
  { stockCode: "003550", price: 180000, avgPrice: 200000, qty: 15, changePercent: -10.0 },
  { stockCode: "006400", price: 32000, avgPrice: 35000, qty: 50, changePercent: -8.6 },
  { stockCode: "012330", price: 28000, avgPrice: 30000, qty: 40, changePercent: -6.7 },
  { stockCode: "015760", price: 85000, avgPrice: 90000, qty: 20, changePercent: -5.6 },
];

// MSW용 예수금 데이터
export const mockCashBalanceMSW = {
  cashBalance: 1000000,
};

// 메뉴 아이템 목업 데이터
export const mockMenuItems = [
  { name: "자산", active: true },
  { name: "거래내역", active: false },
];
