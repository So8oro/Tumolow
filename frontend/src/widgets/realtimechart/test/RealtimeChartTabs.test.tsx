import { render, screen, fireEvent } from '@testing-library/react';
import RealtimeChartTabs from '../ui/RealtimeChartTabs';
import { REALTIME_TABS } from '../model/constant';

const mockOnChange = jest.fn();

describe('RealtimeChartTabs', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('렌더링 테스트', () => {
    test('탭 순서가 올바르게 설정되어 있다', () => {
      expect(REALTIME_TABS).toEqual(['급상승', '급하락', '거래대금', '거래량']);
    });

    test('RealtimeChartTabs가 정상적으로 렌더링된다', () => {
      render(
        <RealtimeChartTabs
          selectedTab="거래대금"
          onChange={mockOnChange}
        />
      );

      expect(screen.getByRole('navigation', { name: '실시간차트탭' })).toBeInTheDocument();
    });

    test('모든 탭 버튼이 렌더링된다', () => {
      render(
        <RealtimeChartTabs
          selectedTab="거래대금"
          onChange={mockOnChange}
        />
      );

      REALTIME_TABS.forEach(tab => {
        expect(screen.getByRole('tab', { name: tab })).toBeInTheDocument();
      });
    });

    test('선택된 탭이 올바르게 표시된다', () => {
      render(
        <RealtimeChartTabs
          selectedTab="거래량"
          onChange={mockOnChange}
        />
      );

      const selectedTab = screen.getByRole('tab', { name: '거래량' });
      expect(selectedTab).toHaveAttribute('aria-selected', 'true');
    });

    test('선택되지 않은 탭들이 올바르게 표시된다', () => {
      render(
        <RealtimeChartTabs
          selectedTab="거래대금"
          onChange={mockOnChange}
        />
      );

      const unselectedTabs = REALTIME_TABS.filter(tab => tab !== '거래대금');
      unselectedTabs.forEach(tab => {
        const tabElement = screen.getByRole('tab', { name: tab });
        expect(tabElement).toHaveAttribute('aria-selected', 'false');
      });
    });
  });

  describe('탭 클릭 테스트', () => {
    test('탭 클릭 시 onChange가 호출된다', () => {
      render(
        <RealtimeChartTabs
          selectedTab="거래대금"
          onChange={mockOnChange}
        />
      );

      const 거래량Tab = screen.getByRole('tab', { name: '거래량' });
      fireEvent.click(거래량Tab);

      expect(mockOnChange).toHaveBeenCalledWith('거래량');
    });

    test('모든 탭 클릭이 정상적으로 작동한다', () => {
      render(
        <RealtimeChartTabs
          selectedTab="거래대금"
          onChange={mockOnChange}
        />
      );

      REALTIME_TABS.forEach(tab => {
        const tabElement = screen.getByRole('tab', { name: tab });
        fireEvent.click(tabElement);
        expect(mockOnChange).toHaveBeenCalledWith(tab);
      });

      expect(mockOnChange).toHaveBeenCalledTimes(REALTIME_TABS.length);
    });

    test('같은 탭을 여러 번 클릭해도 onChange가 호출된다', () => {
      render(
        <RealtimeChartTabs
          selectedTab="거래대금"
          onChange={mockOnChange}
        />
      );

      const 거래대금Tab = screen.getByRole('tab', { name: '거래대금' });
      
      fireEvent.click(거래대금Tab);
      fireEvent.click(거래대금Tab);
      fireEvent.click(거래대금Tab);

      expect(mockOnChange).toHaveBeenCalledTimes(3);
      expect(mockOnChange).toHaveBeenNthCalledWith(1, '거래대금');
      expect(mockOnChange).toHaveBeenNthCalledWith(2, '거래대금');
      expect(mockOnChange).toHaveBeenNthCalledWith(3, '거래대금');
    });
  });

  describe('인디케이터 테스트', () => {
    test('인디케이터가 렌더링된다', () => {
      render(
        <RealtimeChartTabs
          selectedTab="거래대금"
          onChange={mockOnChange}
        />
      );

      const indicator = screen.getByRole('navigation', { name: '실시간차트탭' })
        .querySelector('span');
      expect(indicator).toBeInTheDocument();
    });

    test('인디케이터가 선택된 탭 아래에 위치한다', () => {
      render(
        <RealtimeChartTabs
          selectedTab="급상승"
          onChange={mockOnChange}
        />
      );

      const indicator = screen.getByRole('navigation', { name: '실시간차트탭' })
        .querySelector('span');
      expect(indicator).toHaveClass('absolute', 'bottom-0');
    });
  });

  describe('접근성 테스트', () => {
    test('모든 탭이 올바른 role을 가진다', () => {
      render(
        <RealtimeChartTabs
          selectedTab="거래대금"
          onChange={mockOnChange}
        />
      );

      REALTIME_TABS.forEach(tab => {
        const tabElement = screen.getByRole('tab', { name: tab });
        expect(tabElement).toBeInTheDocument();
      });
    });

    test('네비게이션이 올바른 aria-label을 가진다', () => {
      render(
        <RealtimeChartTabs
          selectedTab="거래대금"
          onChange={mockOnChange}
        />
      );

      const navigation = screen.getByRole('navigation', { name: '실시간차트탭' });
      expect(navigation).toHaveAttribute('aria-label', '실시간차트탭');
    });

    test('각 탭이 올바른 aria-label을 가진다', () => {
      render(
        <RealtimeChartTabs
          selectedTab="거래대금"
          onChange={mockOnChange}
        />
      );

      REALTIME_TABS.forEach(tab => {
        const tabElement = screen.getByRole('tab', { name: tab });
        expect(tabElement).toHaveAttribute('aria-label', tab);
      });
    });
  });

  describe('스타일링 테스트', () => {
    test('선택된 탭이 올바른 스타일을 가진다', () => {
      render(
        <RealtimeChartTabs
          selectedTab="거래대금"
          onChange={mockOnChange}
        />
      );

      const selectedTab = screen.getByRole('tab', { name: '거래대금' });
      expect(selectedTab).toHaveClass('text-gray-900');
    });

    test('선택되지 않은 탭이 올바른 스타일을 가진다', () => {
      render(
        <RealtimeChartTabs
          selectedTab="거래대금"
          onChange={mockOnChange}
        />
      );

      const unselectedTab = screen.getByRole('tab', { name: '거래량' });
      expect(unselectedTab).toHaveClass('text-gray-500');
    });

    test('탭 버튼들이 올바른 기본 스타일을 가진다', () => {
      render(
        <RealtimeChartTabs
          selectedTab="거래대금"
          onChange={mockOnChange}
        />
      );

      REALTIME_TABS.forEach(tab => {
        const tabElement = screen.getByRole('tab', { name: tab });
        expect(tabElement).toHaveClass('px-5', 'py-2.5', 'text-sm', 'font-medium', 'rounded-lg', 'transition-colors');
      });
    });
  });

  describe('props 변경 테스트', () => {
    test('selectedTab이 변경되면 선택된 탭이 업데이트된다', () => {
      const { rerender } = render(
        <RealtimeChartTabs
          selectedTab="거래대금"
          onChange={mockOnChange}
        />
      );

      expect(screen.getByRole('tab', { name: '거래대금' })).toHaveAttribute('aria-selected', 'true');

      rerender(
        <RealtimeChartTabs
          selectedTab="급하락"
          onChange={mockOnChange}
        />
      );

      expect(screen.getByRole('tab', { name: '거래대금' })).toHaveAttribute('aria-selected', 'false');
      expect(screen.getByRole('tab', { name: '급하락' })).toHaveAttribute('aria-selected', 'true');
    });
  });
});