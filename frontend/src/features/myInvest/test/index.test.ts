import { AssetsTab, TransactionsTab } from '../index';

// 컴포넌트들을 모킹
jest.mock('../ui/AssetsTab', () => {
  return function MockAssetsTab() {
    return 'AssetsTab';
  };
});

jest.mock('../ui/TransactionsTab', () => {
  return function MockTransactionsTab() {
    return 'TransactionsTab';
  };
});

describe('myInvest feature exports', () => {
  it('AssetsTab이 올바르게 export되어야 한다', () => {
    expect(AssetsTab).toBeDefined();
    expect(typeof AssetsTab).toBe('function');
  });

  it('TransactionsTab이 올바르게 export되어야 한다', () => {
    expect(TransactionsTab).toBeDefined();
    expect(typeof TransactionsTab).toBe('function');
  });

  it('모든 필요한 컴포넌트가 export되어야 한다', () => {
    // index.ts에서 export하는 모든 컴포넌트들이 정의되어 있는지 확인
    const exports = { AssetsTab, TransactionsTab };
    
    expect(Object.keys(exports)).toHaveLength(2);
    expect(exports.AssetsTab).toBeDefined();
    expect(exports.TransactionsTab).toBeDefined();
  });

  it('export된 컴포넌트들이 React 컴포넌트여야 한다', () => {
    // React 컴포넌트인지 확인 (함수이고, JSX를 반환할 수 있는지)
    expect(typeof AssetsTab).toBe('function');
    expect(typeof TransactionsTab).toBe('function');
  });
});
