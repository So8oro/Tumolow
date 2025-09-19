/**
 * 자산 관련 유틸리티 함수들
 */

export interface AssetCalculationResult {
  totalValue: number;
  totalProfit: number;
  totalProfitPercent: number;
}

export interface StockCalculationResult {
  totalStockValue: number;
  totalStockAvgValue: number;
  totalStockProfit: number;
  totalStockProfitPercent: number;
}

/**
 * 보유 주식들의 총 가치와 수익률을 계산합니다.
 */
export const calculateStockTotals = (
  holdings: Array<{
    price: number;
    avgPrice: number;
    qty: number;
    changePercent: number;
  }>
): StockCalculationResult => {
  const totalStockValue = holdings.reduce((sum, stock) => sum + (stock.price * stock.qty), 0);
  const totalStockAvgValue = holdings.reduce((sum, stock) => sum + (stock.avgPrice * stock.qty), 0);
  const totalStockProfit = totalStockValue - totalStockAvgValue;
  const totalStockProfitPercent = totalStockAvgValue > 0 ? ((totalStockProfit / totalStockAvgValue) * 100) : 0;

  return {
    totalStockValue,
    totalStockAvgValue,
    totalStockProfit,
    totalStockProfitPercent,
  };
};

/**
 * 전체 자산의 총 가치와 수익률을 계산합니다.
 */
export const calculateTotalAssets = (
  cashBalance: number,
  stockTotals: StockCalculationResult
): AssetCalculationResult => {
  const totalValue = cashBalance + stockTotals.totalStockValue;
  const totalProfit = stockTotals.totalStockProfit; // 예수금은 변동 없음
  const totalProfitPercent = stockTotals.totalStockAvgValue > 0 
    ? ((stockTotals.totalStockProfit / stockTotals.totalStockAvgValue) * 100) 
    : 0;

  return {
    totalValue,
    totalProfit,
    totalProfitPercent,
  };
};

/**
 * 개별 주식의 수익률을 계산합니다.
 */
export const calculateStockProfit = (currentPrice: number, avgPrice: number) => {
  return currentPrice - avgPrice;
};

/**
 * 수익률에 따른 색상 클래스를 반환합니다.
 */
export const getProfitColorClass = (profit: number, isPercent = false): string => {
  const value = isPercent ? profit : (profit >= 0 ? 1 : -1);
  return value >= 0 ? 'text-red-500' : 'text-blue-500';
};

/**
 * 수익률에 따른 배경 색상 클래스를 반환합니다.
 */
export const getProfitBgColorClass = (profit: number, isPercent = false): string => {
  const value = isPercent ? profit : (profit >= 0 ? 1 : -1);
  return value >= 0 ? 'bg-red-50' : 'bg-blue-50';
};
