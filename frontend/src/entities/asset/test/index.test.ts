import * as AssetEntity from '../index';

describe('asset entity exports', () => {
  it('모든 필요한 모듈이 export되어야 한다', () => {
    // index.ts에서 export하는 모든 모듈들이 정의되어 있는지 확인
    expect(AssetEntity).toBeDefined();
    expect(typeof AssetEntity).toBe('object');
  });

  it('타입들은 TypeScript 컴파일 타임에만 존재하므로 런타임 테스트에서 제외한다', () => {
    // 타입들은 런타임에 존재하지 않으므로 함수와 컴포넌트만 테스트
    expect(AssetEntity).toBeDefined();
  });

  it('훅들이 export되어야 한다', () => {
    // hooks 모듈의 훅들이 export되는지 확인
    expect(AssetEntity).toHaveProperty('useCashBalance');
    expect(AssetEntity).toHaveProperty('useHoldings');
    expect(AssetEntity).toHaveProperty('useAssetsData');
  });

  it('API 함수들이 export되어야 한다', () => {
    // api 모듈의 함수들이 export되는지 확인
    expect(AssetEntity).toHaveProperty('getCashBalance');
    expect(AssetEntity).toHaveProperty('getHoldings');
  });

  it('유틸리티 함수들이 export되어야 한다', () => {
    // assetUtils 모듈의 함수들이 export되는지 확인
    expect(AssetEntity).toHaveProperty('calculateStockTotals');
    expect(AssetEntity).toHaveProperty('calculateTotalAssets');
    expect(AssetEntity).toHaveProperty('calculateStockProfit');
    expect(AssetEntity).toHaveProperty('getProfitColorClass');
    expect(AssetEntity).toHaveProperty('getProfitBgColorClass');
  });

  it('포맷 유틸리티 함수들이 export되어야 한다', () => {
    // formatUtils 모듈의 함수들이 export되는지 확인
    expect(AssetEntity).toHaveProperty('formatCurrencyWithUnit');
    expect(AssetEntity).toHaveProperty('formatCurrency');
    expect(AssetEntity).toHaveProperty('formatPercent');
  });

  it('UI 컴포넌트들이 export되어야 한다', () => {
    // ui 모듈의 컴포넌트들이 export되는지 확인
    expect(AssetEntity).toHaveProperty('AssetCard');
    expect(AssetEntity).toHaveProperty('StockItem');
    expect(AssetEntity).toHaveProperty('AccountInfo');
  });

  it('export된 함수들이 실제로 함수여야 한다', () => {
    // 주요 함수들이 실제로 함수인지 확인
    expect(typeof AssetEntity.useCashBalance).toBe('function');
    expect(typeof AssetEntity.useHoldings).toBe('function');
    expect(typeof AssetEntity.useAssetsData).toBe('function');
    expect(typeof AssetEntity.getCashBalance).toBe('function');
    expect(typeof AssetEntity.getHoldings).toBe('function');
    expect(typeof AssetEntity.calculateStockTotals).toBe('function');
    expect(typeof AssetEntity.calculateTotalAssets).toBe('function');
    expect(typeof AssetEntity.calculateStockProfit).toBe('function');
    expect(typeof AssetEntity.getProfitColorClass).toBe('function');
    expect(typeof AssetEntity.getProfitBgColorClass).toBe('function');
    expect(typeof AssetEntity.formatCurrencyWithUnit).toBe('function');
    expect(typeof AssetEntity.formatCurrency).toBe('function');
    expect(typeof AssetEntity.formatPercent).toBe('function');
  });

  it('export된 컴포넌트들이 React 컴포넌트여야 한다', () => {
    // UI 컴포넌트들이 함수인지 확인
    expect(typeof AssetEntity.AssetCard).toBe('function');
    expect(typeof AssetEntity.StockItem).toBe('function');
    expect(typeof AssetEntity.AccountInfo).toBe('function');
  });
});
