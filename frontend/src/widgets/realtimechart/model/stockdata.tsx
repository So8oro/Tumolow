import type { RealtimeChartResponse, StockDetail } from './realtimechartTypes';
import { masterFile } from '@/entities/stock/model/masterFile';

// 마스터파일을 기반으로 실시간 차트 목업데이터 생성
const generateStockData = (): StockDetail[] => {
  return masterFile.map((stock: { stockCode: string; companyName: string }, index: number) => {
    // 종목코드를 기반으로 시드값 생성하여 기본 데이터 보장
    const seed = stock.stockCode.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const baseRandom = (seed * 9301 + 49297) % 233280 / 233280; // 기본 시드 기반 랜덤
    
    // 시간 기반 변동 추가 (실시간 효과)
    const timeVariation = Math.sin(Date.now() / 10000 + seed) * 0.1; // 시간에 따른 변동
    const randomVariation = (Math.random() - 0.5) * 0.05; // 추가 랜덤 변동
    const totalVariation = baseRandom + timeVariation + randomVariation;
    
    // 기본 가격 범위 설정 (종목별로 다른 범위)
    const basePrice = 10000 + (index * 1000) + Math.floor(baseRandom * 50000);
    const change = Math.floor((totalVariation - 0.5) * basePrice * 0.1); // ±5% 변동
    const price = Math.max(1000, basePrice + change); // 최소 가격 보장
    const changeRate = Number(((change / (basePrice - change)) * 100).toFixed(2));
    
    return {
      stockCode: stock.stockCode,
      name: stock.companyName,
      price: price,
      high: price + Math.floor(Math.abs(totalVariation) * 1000),
      low: Math.max(1000, price - Math.floor(Math.abs(totalVariation) * 1000)),
      open: basePrice,
      standard: basePrice - change,
      change: change,
      changeRate: changeRate,
      volume: Math.floor(Math.abs(totalVariation) * 10000000) + 100000,
      amount: 0, // 계산으로 업데이트
    };
  }).map((stock: StockDetail) => ({
    ...stock,
    amount: stock.price * stock.volume, // 거래대금 계산
  }));
};

export const stockData: RealtimeChartResponse = {
  baseTime: Date.now(),
  criteria: {
    ranking: 'amount',
  },
  count: masterFile.length,
  Out: generateStockData(),
};
