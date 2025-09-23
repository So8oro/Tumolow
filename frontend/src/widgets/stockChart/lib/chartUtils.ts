/**
 * 차트 관련 유틸리티 함수들
 */

export interface CandleData {
  baseTime: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface OHLCData {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

/**
 * 캔들 데이터를 Highcharts OHLC 형식으로 변환
 */
export const toOHLC = (candles: CandleData[]): number[][] => {
  return candles
    .map(candle => [
      Number(candle.baseTime),
      Number(candle.open),
      Number(candle.high),
      Number(candle.low),
      Number(candle.close),
    ])
    .filter(row => row.every(Number.isFinite))
    .sort((a, b) => a[0] - b[0]);
};

/**
 * interval에 따른 밀리초 값 반환
 */
export const getIntervalMs = (interval: string): number => {
  switch (interval) {
    case '1min':
      return 60 * 1000; // 1분
    case '5min':
      return 5 * 60 * 1000; // 5분
    case '15min':
      return 15 * 60 * 1000; // 15분
    case '30min':
      return 30 * 60 * 1000; // 30분
    case '60min':
      return 60 * 60 * 1000; // 1시간
    case 'day':
      return 24 * 60 * 60 * 1000; // 1일
    case 'week':
      return 7 * 24 * 60 * 60 * 1000; // 1주
    case 'month':
      return 30 * 24 * 60 * 60 * 1000; // 1달 (대략)
    default:
      return 60 * 1000; // 기본 1분
  }
};

/**
 * interval에 따른 최대 과거 데이터 요청 범위 반환
 */
export const getMaxHistoricalRange = (interval: string): number => {
  switch (interval) {
    case '1min':
      return 75 * 60 * 1000; // 75분
    case '5min':
      return 6 * 60 * 60 * 1000; // 6시간
    case '15min':
      return 12 * 60 * 60 * 1000; // 12시간
    case '30min':
      return 24 * 60 * 60 * 1000; // 1일
    case '60min':
      return 3 * 24 * 60 * 60 * 1000; // 3일
    case 'day':
      return 30 * 24 * 60 * 60 * 1000; // 30일
    case 'week':
      return 6 * 30 * 24 * 60 * 60 * 1000; // 6개월
    case 'month':
      return 2 * 365 * 24 * 60 * 60 * 1000; // 2년
    default:
      return 75 * 60 * 1000; // 기본 75분
  }
};

/**
 * 시간 포맷팅 함수
 */
export const formatTime = (timestamp: number): string => {
  return new Date(timestamp).toLocaleString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

/**
 * 가격 포맷팅 함수
 */
export const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('ko-KR').format(price);
};

/**
 * 디바운스 함수
 */
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number,
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

/**
 * 중복 제거 및 정렬 함수
 */
export const deduplicateAndSort = (data: CandleData[]): CandleData[] => {
  const uniqueData = data.filter(
    (item, index, self) =>
      index === self.findIndex(t => t.baseTime === item.baseTime),
  );

  return uniqueData.sort((a, b) => Number(a.baseTime) - Number(b.baseTime));
};
