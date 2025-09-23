import {
  getStatusText,
  getStatusColor,
  getSideText,
  getSideColor,
  getSideBgColor,
  formatPrice,
  formatTime,
  isOrderCancellable,
} from './orderUtils';
import { OrderStatus, OrderSide } from '@/entities/order/model/types';

describe('orderUtils', () => {
  describe('getStatusText', () => {
    it('각 주문 상태에 맞는 텍스트를 반환한다', () => {
      expect(getStatusText('PENDING')).toBe('미체결');
      expect(getStatusText('FILLED')).toBe('체결됨');
      expect(getStatusText('CANCELLED')).toBe('취소됨');
      expect(getStatusText('PARTIAL_FILLED')).toBe('부분체결');
    });
  });

  describe('getStatusColor', () => {
    it('각 주문 상태에 맞는 색상 클래스를 반환한다', () => {
      expect(getStatusColor('PENDING')).toBe('text-yellow-600 bg-yellow-50');
      expect(getStatusColor('FILLED')).toBe('text-green-600 bg-green-50');
      expect(getStatusColor('CANCELLED')).toBe('text-red-600 bg-red-50');
      expect(getStatusColor('PARTIAL_FILLED')).toBe('text-blue-600 bg-blue-50');
    });
  });

  describe('getSideText', () => {
    it('매수/매도에 맞는 텍스트를 반환한다', () => {
      expect(getSideText('BUY')).toBe('매수');
      expect(getSideText('SELL')).toBe('매도');
    });
  });

  describe('getSideColor', () => {
    it('매수/매도에 맞는 텍스트 색상을 반환한다', () => {
      expect(getSideColor('BUY')).toBe('text-red-600');
      expect(getSideColor('SELL')).toBe('text-blue-600');
    });
  });

  describe('getSideBgColor', () => {
    it('매수/매도에 맞는 배경 색상을 반환한다', () => {
      expect(getSideBgColor('BUY')).toBe('bg-red-50 border-red-200');
      expect(getSideBgColor('SELL')).toBe('bg-blue-50 border-blue-200');
    });
  });

  describe('formatPrice', () => {
    it('가격을 올바르게 포맷팅한다', () => {
      expect(formatPrice(75000)).toBe('75,000');
      expect(formatPrice(1000000)).toBe('1,000,000');
      expect(formatPrice(0)).toBe('0');
    });
  });

  describe('formatTime', () => {
    it('시간을 올바르게 포맷팅한다', () => {
      const timestamp = 1649519654379; // 2022-04-09 11:00:54
      const formatted = formatTime(timestamp);

      // 한국어 로케일로 포맷팅된 시간이 포함되어야 함
      expect(formatted).toMatch(/\d{2}\.\s*\d{2}/); // MM. DD 형식
      expect(formatted).toMatch(/\d{2}:\d{2}/); // HH:MM 형식
    });
  });

  describe('isOrderCancellable', () => {
    it('PENDING 상태일 때만 취소 가능하다고 반환한다', () => {
      expect(isOrderCancellable('PENDING')).toBe(true);
      expect(isOrderCancellable('FILLED')).toBe(false);
      expect(isOrderCancellable('CANCELLED')).toBe(false);
      expect(isOrderCancellable('PARTIAL_FILLED')).toBe(false);
    });
  });
});
