import {
  toOHLC,
  getIntervalMs,
  getMaxHistoricalRange,
  formatTime,
  formatPrice,
  debounce,
  deduplicateAndSort,
  CandleData,
} from '../chartUtils';

describe('chartUtils', () => {
  describe('toOHLC', () => {
    it('캔들 데이터를 OHLC 형식으로 변환해야 한다', () => {
      const candles: CandleData[] = [
        {
          baseTime: 1640995200000,
          open: 100,
          high: 110,
          low: 95,
          close: 105,
          volume: 1000,
        },
        {
          baseTime: 1640995260000,
          open: 105,
          high: 115,
          low: 100,
          close: 110,
          volume: 1200,
        },
      ];

      const result = toOHLC(candles);

      expect(result).toEqual([
        [1640995200000, 100, 110, 95, 105],
        [1640995260000, 105, 115, 100, 110],
      ]);
    });

    it('유효하지 않은 데이터를 필터링해야 한다', () => {
      const candles: CandleData[] = [
        {
          baseTime: 1640995200000,
          open: 100,
          high: 110,
          low: 95,
          close: 105,
          volume: 1000,
        },
        {
          baseTime: NaN,
          open: 105,
          high: 115,
          low: 100,
          close: 110,
          volume: 1200,
        },
      ];

      const result = toOHLC(candles);

      expect(result).toHaveLength(1);
      expect(result[0][0]).toBe(1640995200000);
    });

    it('시간순으로 정렬해야 한다', () => {
      const candles: CandleData[] = [
        {
          baseTime: 1640995260000,
          open: 105,
          high: 115,
          low: 100,
          close: 110,
          volume: 1200,
        },
        {
          baseTime: 1640995200000,
          open: 100,
          high: 110,
          low: 95,
          close: 105,
          volume: 1000,
        },
      ];

      const result = toOHLC(candles);

      expect(result[0][0]).toBe(1640995200000);
      expect(result[1][0]).toBe(1640995260000);
    });
  });

  describe('getIntervalMs', () => {
    it('올바른 시간 간격을 반환해야 한다', () => {
      expect(getIntervalMs('1min')).toBe(60 * 1000);
      expect(getIntervalMs('5min')).toBe(5 * 60 * 1000);
      expect(getIntervalMs('15min')).toBe(15 * 60 * 1000);
      expect(getIntervalMs('30min')).toBe(30 * 60 * 1000);
      expect(getIntervalMs('60min')).toBe(60 * 60 * 1000);
      expect(getIntervalMs('day')).toBe(24 * 60 * 60 * 1000);
      expect(getIntervalMs('week')).toBe(7 * 24 * 60 * 60 * 1000);
      expect(getIntervalMs('month')).toBe(30 * 24 * 60 * 60 * 1000);
    });

    it('알 수 없는 interval에 대해 기본값을 반환해야 한다', () => {
      expect(getIntervalMs('unknown')).toBe(60 * 1000);
    });
  });

  describe('getMaxHistoricalRange', () => {
    it('올바른 최대 과거 범위를 반환해야 한다', () => {
      expect(getMaxHistoricalRange('1min')).toBe(75 * 60 * 1000);
      expect(getMaxHistoricalRange('5min')).toBe(6 * 60 * 60 * 1000);
      expect(getMaxHistoricalRange('15min')).toBe(12 * 60 * 60 * 1000);
      expect(getMaxHistoricalRange('30min')).toBe(24 * 60 * 60 * 1000);
      expect(getMaxHistoricalRange('60min')).toBe(3 * 24 * 60 * 60 * 1000);
      expect(getMaxHistoricalRange('day')).toBe(30 * 24 * 60 * 60 * 1000);
      expect(getMaxHistoricalRange('week')).toBe(6 * 30 * 24 * 60 * 60 * 1000);
      expect(getMaxHistoricalRange('month')).toBe(
        2 * 365 * 24 * 60 * 60 * 1000,
      );
    });

    it('알 수 없는 interval에 대해 기본값을 반환해야 한다', () => {
      expect(getMaxHistoricalRange('unknown')).toBe(75 * 60 * 1000);
    });
  });

  describe('formatTime', () => {
    it('시간을 올바르게 포맷팅해야 한다', () => {
      const timestamp = 1640995200000; // 2022-01-01 00:00:00 UTC
      const result = formatTime(timestamp);

      expect(result).toContain('2022');
      expect(result).toContain('1');
    });
  });

  describe('formatPrice', () => {
    it('가격을 올바르게 포맷팅해야 한다', () => {
      expect(formatPrice(1234567)).toBe('1,234,567');
      expect(formatPrice(1000)).toBe('1,000');
      expect(formatPrice(0)).toBe('0');
    });
  });

  describe('debounce', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('함수를 디바운스해야 한다', () => {
      const mockFn = jest.fn();
      const debouncedFn = debounce(mockFn, 100);

      debouncedFn();
      debouncedFn();
      debouncedFn();

      expect(mockFn).not.toHaveBeenCalled();

      jest.advanceTimersByTime(100);

      expect(mockFn).toHaveBeenCalledTimes(1);
    });
  });

  describe('deduplicateAndSort', () => {
    it('중복을 제거하고 시간순으로 정렬해야 한다', () => {
      const data: CandleData[] = [
        {
          baseTime: 1640995260000,
          open: 105,
          high: 115,
          low: 100,
          close: 110,
          volume: 1200,
        },
        {
          baseTime: 1640995200000,
          open: 100,
          high: 110,
          low: 95,
          close: 105,
          volume: 1000,
        },
        {
          baseTime: 1640995200000, // 중복
          open: 100,
          high: 110,
          low: 95,
          close: 105,
          volume: 1000,
        },
      ];

      const result = deduplicateAndSort(data);

      expect(result).toHaveLength(2);
      expect(result[0].baseTime).toBe(1640995200000);
      expect(result[1].baseTime).toBe(1640995260000);
    });
  });
});
