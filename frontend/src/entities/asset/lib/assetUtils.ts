import { HoldingItem } from '@/entities/asset/model/types';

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

export const calculateStockTotals = (
  holdings: HoldingItem[],
): StockCalculationResult => {
  if (!holdings || holdings.length === 0) {
    return {
      totalStockValue: 0,
      totalStockAvgValue: 0,
      totalStockProfit: 0,
      totalStockProfitPercent: 0,
    };
  }

  const totalStockValue = holdings.reduce(
    (sum, stock) => sum + stock.price * stock.qty,
    0,
  );
  const totalStockAvgValue = holdings.reduce(
    (sum, stock) => sum + stock.avgPrice * stock.qty,
    0,
  );
  const totalStockProfit = totalStockValue - totalStockAvgValue;
  const totalStockProfitPercent =
    totalStockAvgValue > 0 ? (totalStockProfit / totalStockAvgValue) * 100 : 0;

  return {
    totalStockValue,
    totalStockAvgValue,
    totalStockProfit,
    totalStockProfitPercent: Number(totalStockProfitPercent.toFixed(2)),
  };
};

export const calculateTotalAssets = (
  cashBalance: number,
  stockTotals: StockCalculationResult,
): AssetCalculationResult => {
  const totalValue = cashBalance + stockTotals.totalStockValue;
  const initialCapital = 10000000; // 천만원 시작 기준
  const totalProfit = totalValue - initialCapital; // 천만원 대비 수익
  const totalProfitPercent =
    initialCapital > 0 ? (totalProfit / initialCapital) * 100 : 0;

  return {
    totalValue,
    totalProfit,
    totalProfitPercent: Number(totalProfitPercent.toFixed(2)),
  };
};

export const calculateStockProfit = (
  currentPrice: number,
  avgPrice: number,
) => {
  return currentPrice - avgPrice;
};

export const getProfitColorClass = (
  profit: number,
  isPercent = false,
): string => {
  const value = isPercent ? profit : profit >= 0 ? 1 : -1;
  return value >= 0 ? 'text-red-500' : 'text-blue-500';
};

export const getProfitBgColorClass = (
  profit: number,
  isPercent = false,
): string => {
  const value = isPercent ? profit : profit >= 0 ? 1 : -1;
  return value >= 0 ? 'bg-red-50' : 'bg-blue-50';
};
