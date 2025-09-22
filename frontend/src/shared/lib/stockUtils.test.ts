import {
  formatStockPrice,
  formatChangeRate,
  formatVolume,
  formatTradingAmount,
  getChangeRateColorClass,
  paginateData,
  calculateTotalPages,
} from './stockUtils';

describe('stockUtils', () => {
  describe('formatStockPrice', () => {
    test('가격을 한국 원화 형식으로 포맷팅한다', () => {
      expect(formatStockPrice(80400)).toBe('80,400원');
      expect(formatStockPrice(1000000)).toBe('1,000,000원');
    });
  });

  describe('formatChangeRate', () => {
    test('양수 등락률을 올바르게 포맷팅한다', () => {
      expect(formatChangeRate(1.77)).toBe('+1.77%');
      expect(formatChangeRate(5.2)).toBe('+5.20%');
    });

    test('음수 등락률을 올바르게 포맷팅한다', () => {
      expect(formatChangeRate(-1.77)).toBe('-1.77%');
      expect(formatChangeRate(-5.2)).toBe('-5.20%');
    });

    test('0% 등락률을 올바르게 포맷팅한다', () => {
      expect(formatChangeRate(0)).toBe('0.00%');
    });
  });

  describe('formatVolume', () => {
    test('거래량을 천 단위 구분자로 포맷팅한다', () => {
      expect(formatVolume(11075000)).toBe('11,075,000주');
      expect(formatVolume(1000)).toBe('1,000주');
    });
  });

  describe('formatTradingAmount', () => {
    test('거래대금을 억원 단위로 포맷팅한다', () => {
      expect(formatTradingAmount(80400, 11075000)).toBe('8904억원');
      expect(formatTradingAmount(100000, 1000000)).toBe('1000억원');
    });
  });

  describe('getChangeRateColorClass', () => {
    test('양수 등락률에 대해 빨간색 클래스를 반환한다', () => {
      expect(getChangeRateColorClass(1.77)).toBe('text-red-500');
      expect(getChangeRateColorClass(0.1)).toBe('text-red-500');
    });

    test('음수 등락률에 대해 파란색 클래스를 반환한다', () => {
      expect(getChangeRateColorClass(-1.77)).toBe('text-blue-500');
      expect(getChangeRateColorClass(-0.1)).toBe('text-blue-500');
    });

    test('0% 등락률에 대해 파란색 클래스를 반환한다', () => {
      expect(getChangeRateColorClass(0)).toBe('text-blue-500');
    });
  });

  describe('paginateData', () => {
    const testData = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

    test('첫 번째 페이지를 올바르게 반환한다', () => {
      expect(paginateData(testData, 1, 3)).toEqual([1, 2, 3]);
    });

    test('중간 페이지를 올바르게 반환한다', () => {
      expect(paginateData(testData, 2, 3)).toEqual([4, 5, 6]);
    });

    test('마지막 페이지를 올바르게 반환한다', () => {
      expect(paginateData(testData, 4, 3)).toEqual([10]);
    });

    test('빈 배열을 처리한다', () => {
      expect(paginateData([], 1, 3)).toEqual([]);
    });
  });

  describe('calculateTotalPages', () => {
    test('총 페이지 수를 올바르게 계산한다', () => {
      expect(calculateTotalPages(100, 10)).toBe(10);
      expect(calculateTotalPages(101, 10)).toBe(11);
      expect(calculateTotalPages(99, 10)).toBe(10);
    });

    test('0개 아이템을 처리한다', () => {
      expect(calculateTotalPages(0, 10)).toBe(0);
    });
  });
});

