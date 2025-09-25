import {
  isMarketClosed,
  getMarketCloseMessage,
  getMarketStatus,
  getMarketStatusStyles,
  formatCurrentTime,
} from './marketUtils';

describe('marketUtils', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('isMarketClosed', () => {
    test('장중 시간에 false를 반환한다', () => {
      // 10:30은 장중 시간 (9:00-15:20)
      const mockDate = new Date('2024-01-15T10:30:00');
      const originalDate = global.Date;
      
      global.Date = jest.fn(() => mockDate) as any;
      
      expect(isMarketClosed()).toBe(false);
      
      global.Date = originalDate;
    });

    test('장마감 시간에 true를 반환한다', () => {
      // 16:00은 장마감 시간
      const mockDate = new Date('2024-01-15T16:00:00');
      const originalDate = global.Date;
      
      global.Date = jest.fn(() => mockDate) as any;
      
      expect(isMarketClosed()).toBe(true);
      
      global.Date = originalDate;
    });

    test('15시 20분에 true를 반환한다', () => {
      // 15:20은 장 마감 시간
      const mockDate = new Date('2024-01-15T15:20:00');
      const originalDate = global.Date;
      
      global.Date = jest.fn(() => mockDate) as any;
      
      expect(isMarketClosed()).toBe(true);
      
      global.Date = originalDate;
    });

    test('주말에 true를 반환한다', () => {
      // 토요일
      const mockDate = new Date('2024-01-13T10:30:00'); // 토요일
      const originalDate = global.Date;
      
      global.Date = jest.fn(() => mockDate) as any;
      
      expect(isMarketClosed()).toBe(true);
      
      global.Date = originalDate;
    });
  });

  describe('getMarketCloseMessage', () => {
    test('장마감 시간에 올바른 메시지를 반환한다', () => {
      // 16:00은 장마감 시간
      const mockDate = new Date('2024-01-15T16:00:00');
      const originalDate = global.Date;
      
      global.Date = jest.fn(() => mockDate) as any;
      
      expect(getMarketCloseMessage()).toBe('장이 마감되었습니다');
      
      global.Date = originalDate;
    });

    test('장중 시간에 빈 문자열을 반환한다', () => {
      // 10:30은 장중 시간
      const mockDate = new Date('2024-01-15T10:30:00');
      const originalDate = global.Date;
      
      global.Date = jest.fn(() => mockDate) as any;
      
      expect(getMarketCloseMessage()).toBe('');
      
      global.Date = originalDate;
    });
  });

  describe('getMarketStatus', () => {
    test('장중 시간에 장중을 반환한다', () => {
      // 10:30은 장중 시간 (9:00-15:20)
      const mockDate = new Date('2024-01-15T10:30:00');
      const originalDate = global.Date;
      
      global.Date = jest.fn(() => mockDate) as any;
      
      expect(getMarketStatus()).toBe('장중');
      
      global.Date = originalDate;
    });

    test('장마감 시간에 장마감을 반환한다', () => {
      // 16:00은 장마감 시간
      const mockDate = new Date('2024-01-15T16:00:00');
      const originalDate = global.Date;
      
      global.Date = jest.fn(() => mockDate) as any;
      
      expect(getMarketStatus()).toBe('장마감');
      
      global.Date = originalDate;
    });

    test('장 시작 시간에 장중을 반환한다', () => {
      // 9:00은 장 시작 시간
      const mockDate = new Date('2024-01-15T09:00:00');
      const originalDate = global.Date;
      
      global.Date = jest.fn(() => mockDate) as any;
      
      expect(getMarketStatus()).toBe('장중');
      
      global.Date = originalDate;
    });

    test('장 마감 직전 시간에 장중을 반환한다', () => {
      // 15:19는 장 마감 직전 시간 (15:20까지 장중)
      const mockDate = new Date('2024-01-15T15:19:00');
      const originalDate = global.Date;
      
      global.Date = jest.fn(() => mockDate) as any;
      
      expect(getMarketStatus()).toBe('장중');
      
      global.Date = originalDate;
    });

    test('15시 20분에 장마감을 반환한다', () => {
      // 15:20은 장 마감 시간
      const mockDate = new Date('2024-01-15T15:20:00');
      const originalDate = global.Date;
      
      global.Date = jest.fn(() => mockDate) as any;
      
      expect(getMarketStatus()).toBe('장마감');
      
      global.Date = originalDate;
    });

    test('장 마감 시간에 장마감을 반환한다', () => {
      // 15:21은 장 마감 시간 (15:20까지 장중)
      const mockDate = new Date('2024-01-15T15:21:00');
      const originalDate = global.Date;
      
      global.Date = jest.fn(() => mockDate) as any;
      
      expect(getMarketStatus()).toBe('장마감');
      
      global.Date = originalDate;
    });
  });

  describe('getMarketStatusStyles', () => {
    test('장중 상태에 대해 올바른 스타일을 반환한다', () => {
      const styles = getMarketStatusStyles('장중');
      
      expect(styles.container).toContain('bg-emerald-50');
      expect(styles.container).toContain('text-emerald-700');
      expect(styles.container).toContain('border-emerald-200');
      expect(styles.dot).toContain('bg-emerald-500');
    });

    test('장마감 상태에 대해 올바른 스타일을 반환한다', () => {
      const styles = getMarketStatusStyles('장마감');
      
      expect(styles.container).toContain('bg-gray-50');
      expect(styles.container).toContain('text-gray-600');
      expect(styles.container).toContain('border-gray-200');
      expect(styles.dot).toContain('bg-gray-400');
    });
  });

  describe('formatCurrentTime', () => {
    test('현재 시간을 올바른 형식으로 포맷팅한다', () => {
      const mockDate = new Date('2024-01-15T14:30:00');
      const originalDate = global.Date;
      
      global.Date = jest.fn(() => mockDate) as any;
      
      const formattedTime = formatCurrentTime();
      expect(formattedTime).toMatch(/^\d{2}:\d{2}$/);
      
      global.Date = originalDate;
    });
  });
});