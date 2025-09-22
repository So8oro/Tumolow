import {
  calculateStockTotals,
  calculateTotalAssets,
  calculateStockProfit,
  getProfitColorClass,
  getProfitBgColorClass,
  type StockCalculationResult,
  type AssetCalculationResult
} from '../lib/assetUtils';
import { HoldingItem } from '../model/types';

describe('assetUtils', () => {
  const mockHoldings: HoldingItem[] = [
    {
      stockCode: 'AAPL',
      price: 150,
      avgPrice: 140,
      qty: 10,
      changePercent: 7.14
    },
    {
      stockCode: 'GOOGL',
      price: 2800,
      avgPrice: 2900,
      qty: 5,
      changePercent: -3.45
    }
  ];

  describe('calculateStockTotals', () => {
    it('빈 배열일 때 0을 반환해야 한다', () => {
      const result = calculateStockTotals([]);
      
      expect(result).toEqual({
        totalStockValue: 0,
        totalStockAvgValue: 0,
        totalStockProfit: 0,
        totalStockProfitPercent: 0,
      });
    });

    it('null이나 undefined일 때 0을 반환해야 한다', () => {
      expect(calculateStockTotals(null as any)).toEqual({
        totalStockValue: 0,
        totalStockAvgValue: 0,
        totalStockProfit: 0,
        totalStockProfitPercent: 0,
      });

      expect(calculateStockTotals(undefined as any)).toEqual({
        totalStockValue: 0,
        totalStockAvgValue: 0,
        totalStockProfit: 0,
        totalStockProfitPercent: 0,
      });
    });

    it('보유종목들의 총 가치를 올바르게 계산해야 한다', () => {
      const result = calculateStockTotals(mockHoldings);
      
      // AAPL: 150 * 10 = 1500
      // GOOGL: 2800 * 5 = 14000
      // 총 가치: 15500
      expect(result.totalStockValue).toBe(15500);
    });

    it('보유종목들의 평균 매수가를 올바르게 계산해야 한다', () => {
      const result = calculateStockTotals(mockHoldings);
      
      // AAPL: 140 * 10 = 1400
      // GOOGL: 2900 * 5 = 14500
      // 총 평균가: 15900
      expect(result.totalStockAvgValue).toBe(15900);
    });

    it('보유종목들의 총 수익을 올바르게 계산해야 한다', () => {
      const result = calculateStockTotals(mockHoldings);
      
      // 총 가치: 15500
      // 총 평균가: 15900
      // 총 수익: 15500 - 15900 = -400
      expect(result.totalStockProfit).toBe(-400);
    });

    it('보유종목들의 수익률을 올바르게 계산해야 한다', () => {
      const result = calculateStockTotals(mockHoldings);
      
      // 수익률: (-400 / 15900) * 100 = -2.52%
      expect(result.totalStockProfitPercent).toBe(-2.52);
    });

    it('수익률이 소수점 둘째 자리까지 반올림되어야 한다', () => {
      const holdings: HoldingItem[] = [
        {
          stockCode: 'TEST',
          price: 100,
          avgPrice: 99,
          qty: 1,
          changePercent: 1.01
        }
      ];

      const result = calculateStockTotals(holdings);
      
      // 수익률: (1 / 99) * 100 = 1.010101...
      // 반올림: 1.01
      expect(result.totalStockProfitPercent).toBe(1.01);
    });

    it('평균 매수가가 0일 때 수익률이 0이어야 한다', () => {
      const holdings: HoldingItem[] = [
        {
          stockCode: 'TEST',
          price: 100,
          avgPrice: 0,
          qty: 1,
          changePercent: 0
        }
      ];

      const result = calculateStockTotals(holdings);
      
      expect(result.totalStockProfitPercent).toBe(0);
    });
  });

  describe('calculateTotalAssets', () => {
    const mockStockTotals: StockCalculationResult = {
      totalStockValue: 15500,
      totalStockAvgValue: 15900,
      totalStockProfit: -400,
      totalStockProfitPercent: -2.52
    };

    it('예수금과 주식 총 가치를 합산해야 한다', () => {
      const result = calculateTotalAssets(5000, mockStockTotals);
      
      // 예수금: 5000 + 주식 총 가치: 15500 = 20500
      expect(result.totalValue).toBe(20500);
    });

    it('총 수익은 주식 수익과 같아야 한다', () => {
      const result = calculateTotalAssets(5000, mockStockTotals);
      
      // 예수금은 변동 없으므로 주식 수익과 동일
      expect(result.totalProfit).toBe(-400);
    });

    it('총 수익률을 올바르게 계산해야 한다', () => {
      const result = calculateTotalAssets(5000, mockStockTotals);
      
      // 총 수익률: (-400 / (20500 - (-400))) * 100 = (-400 / 20900) * 100 = -1.91%
      expect(result.totalProfitPercent).toBe(-1.91);
    });

    it('총 자산이 0일 때 수익률이 0이어야 한다', () => {
      const stockTotals: StockCalculationResult = {
        totalStockValue: 0,
        totalStockAvgValue: 0,
        totalStockProfit: 0,
        totalStockProfitPercent: 0
      };

      const result = calculateTotalAssets(0, stockTotals);
      
      expect(result.totalProfitPercent).toBe(0);
    });

    it('수익률이 소수점 둘째 자리까지 반올림되어야 한다', () => {
      const result = calculateTotalAssets(1000, mockStockTotals);
      
      // 총 수익률: (-400 / (16500 - (-400))) * 100 = (-400 / 16900) * 100 = -2.37%
      expect(result.totalProfitPercent).toBe(-2.37);
    });
  });

  describe('calculateStockProfit', () => {
    it('현재가와 평균가의 차이를 반환해야 한다', () => {
      expect(calculateStockProfit(150, 140)).toBe(10);
      expect(calculateStockProfit(140, 150)).toBe(-10);
      expect(calculateStockProfit(100, 100)).toBe(0);
    });

    it('소수점이 있는 경우도 올바르게 계산해야 한다', () => {
      expect(calculateStockProfit(150.5, 140.2)).toBeCloseTo(10.3);
      expect(calculateStockProfit(140.2, 150.5)).toBeCloseTo(-10.3);
    });
  });

  describe('getProfitColorClass', () => {
    it('양수 수익일 때 빨간색 클래스를 반환해야 한다', () => {
      expect(getProfitColorClass(100)).toBe('text-red-500');
      expect(getProfitColorClass(0.1)).toBe('text-red-500');
    });

    it('음수 수익일 때 파란색 클래스를 반환해야 한다', () => {
      expect(getProfitColorClass(-100)).toBe('text-blue-500');
      expect(getProfitColorClass(-0.1)).toBe('text-blue-500');
    });

    it('0일 때 빨간색 클래스를 반환해야 한다', () => {
      expect(getProfitColorClass(0)).toBe('text-red-500');
    });

    it('isPercent가 true일 때 퍼센트 값으로 판단해야 한다', () => {
      expect(getProfitColorClass(5, true)).toBe('text-red-500');
      expect(getProfitColorClass(-5, true)).toBe('text-blue-500');
      expect(getProfitColorClass(0, true)).toBe('text-red-500');
    });
  });

  describe('getProfitBgColorClass', () => {
    it('양수 수익일 때 빨간색 배경 클래스를 반환해야 한다', () => {
      expect(getProfitBgColorClass(100)).toBe('bg-red-50');
      expect(getProfitBgColorClass(0.1)).toBe('bg-red-50');
    });

    it('음수 수익일 때 파란색 배경 클래스를 반환해야 한다', () => {
      expect(getProfitBgColorClass(-100)).toBe('bg-blue-50');
      expect(getProfitBgColorClass(-0.1)).toBe('bg-blue-50');
    });

    it('0일 때 빨간색 배경 클래스를 반환해야 한다', () => {
      expect(getProfitBgColorClass(0)).toBe('bg-red-50');
    });

    it('isPercent가 true일 때 퍼센트 값으로 판단해야 한다', () => {
      expect(getProfitBgColorClass(5, true)).toBe('bg-red-50');
      expect(getProfitBgColorClass(-5, true)).toBe('bg-blue-50');
      expect(getProfitBgColorClass(0, true)).toBe('bg-red-50');
    });
  });
});
