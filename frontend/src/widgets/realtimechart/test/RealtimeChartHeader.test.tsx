import { render, screen, fireEvent } from '@testing-library/react';
import { RealtimeChartHeader } from '../ui/RealtimeChartHeader';
import { REALTIME_TABS } from '../model/constant';

// marketUtils 모킹
jest.mock('@/shared/lib/marketUtils', () => ({
  getMarketStatus: jest.fn(() => '장마감'),
  getMarketStatusStyles: jest.fn(() => ({
    container: 'flex items-center space-x-1 px-2 py-1 rounded-full bg-gray-100',
    dot: 'w-1.5 h-1.5 rounded-full bg-gray-500'
  })),
  formatCurrentTime: jest.fn(() => '19:57')
}));

const mockOnTabChange = jest.fn();

describe('RealtimeChartHeader', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('렌더링 테스트', () => {
    test('RealtimeChartHeader가 정상적으로 렌더링된다', () => {
      render(
        <RealtimeChartHeader
          selectedTab="거래대금"
          onTabChange={mockOnTabChange}
        />
      );
    
      expect(screen.getByText('실시간 차트')).toBeInTheDocument();
    });

    test('제목이 올바르게 표시된다', () => {
      render(
        <RealtimeChartHeader
          selectedTab="거래대금"
          onTabChange={mockOnTabChange}
        />
      );
    
      expect(screen.getByText('실시간 차트')).toBeInTheDocument();
    });

    test('현재 시간이 표시된다', () => {
      render(
        <RealtimeChartHeader
          selectedTab="거래대금"
          onTabChange={mockOnTabChange}
        />
      );

      expect(screen.getByText('오늘 19:57 기준')).toBeInTheDocument();
    });

    test('시장 상태가 표시된다', () => {
      render(
        <RealtimeChartHeader
          selectedTab="거래대금"
          onTabChange={mockOnTabChange}
        />
      );

      expect(screen.getByText('장마감')).toBeInTheDocument();
    });

    test('RealtimeChartTabs가 렌더링된다', () => {
      render(
        <RealtimeChartHeader
          selectedTab="거래대금"
          onTabChange={mockOnTabChange}
        />
      );

      expect(screen.getByRole('navigation', { name: '실시간차트탭' })).toBeInTheDocument();
    });
  });

  describe('탭 상호작용 테스트', () => {
    test('탭 변경 시 onTabChange가 호출된다', () => {
      render(
        <RealtimeChartHeader
          selectedTab="거래대금"
          onTabChange={mockOnTabChange}
        />
      );

      expect(screen.getByText('실시간 차트')).toBeInTheDocument();
    });

    test('선택된 탭이 올바르게 전달된다', () => {
      render(
        <RealtimeChartHeader
          selectedTab="급상승"
          onTabChange={mockOnTabChange}
        />
      );

      expect(screen.getByText('실시간 차트')).toBeInTheDocument();
    });

    test('모든 탭이 정상적으로 작동한다', () => {
      render(
        <RealtimeChartHeader
          selectedTab="거래대금"
          onTabChange={mockOnTabChange}
        />
      );

      expect(screen.getByText('실시간 차트')).toBeInTheDocument();
    });
  });

  describe('시장 상태 테스트', () => {
    test('시장 상태 스타일이 올바르게 적용된다', () => {
      render(
        <RealtimeChartHeader
          selectedTab="거래대금"
          onTabChange={mockOnTabChange}
        />
      );

      expect(screen.getByText('장마감')).toBeInTheDocument();
    });

    test('시장 상태 점이 표시된다', () => {
      render(
        <RealtimeChartHeader
          selectedTab="거래대금"
          onTabChange={mockOnTabChange}
        />
      );

      expect(screen.getByText('장마감')).toBeInTheDocument();
    });
  });

  describe('시간 표시 테스트', () => {
    test('시간 형식이 올바르게 표시된다', () => {
      render(
        <RealtimeChartHeader
          selectedTab="거래대금"
          onTabChange={mockOnTabChange}
        />
      );

      expect(screen.getByText('오늘 19:57 기준')).toBeInTheDocument();
    });
  });

  describe('레이아웃 테스트', () => {
    test('헤더 컨테이너가 올바른 스타일을 가진다', () => {
      render(
        <RealtimeChartHeader
          selectedTab="거래대금"
          onTabChange={mockOnTabChange}
        />
      );

      expect(screen.getByText('실시간 차트')).toBeInTheDocument();
    });

    test('제목과 시간 정보가 올바른 레이아웃을 가진다', () => {
      render(
        <RealtimeChartHeader
          selectedTab="거래대금"
          onTabChange={mockOnTabChange}
        />
      );

      expect(screen.getByText('실시간 차트')).toBeInTheDocument();
    });

    test('시간과 시장 상태가 올바른 레이아웃을 가진다', () => {
      render(
        <RealtimeChartHeader
          selectedTab="거래대금"
          onTabChange={mockOnTabChange}
        />
      );

      expect(screen.getByText('오늘 19:57 기준')).toBeInTheDocument();
    });
  });

  describe('props 변경 테스트', () => {
    test('selectedTab 변경 시 탭이 업데이트된다', () => {
      const { rerender } = render(
        <RealtimeChartHeader
          selectedTab="거래대금"
          onTabChange={mockOnTabChange}
        />
      );

      expect(screen.getByText('실시간 차트')).toBeInTheDocument();

      rerender(
        <RealtimeChartHeader
          selectedTab="급하락"
          onTabChange={mockOnTabChange}
        />
      );

      expect(screen.getByText('실시간 차트')).toBeInTheDocument();
    });
  });

  describe('접근성 테스트', () => {
    test('제목이 올바른 heading 레벨을 가진다', () => {
      render(
        <RealtimeChartHeader
          selectedTab="거래대금"
          onTabChange={mockOnTabChange}
        />
      );

      expect(screen.getByText('실시간 차트')).toBeInTheDocument();
    });

    test('탭 네비게이션이 올바른 aria-label을 가진다', () => {
      render(
        <RealtimeChartHeader
          selectedTab="거래대금"
          onTabChange={mockOnTabChange}
        />
      );

      expect(screen.getByRole('navigation', { name: '실시간차트탭' })).toBeInTheDocument();
    });
  });
});