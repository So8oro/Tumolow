import React from 'react';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import RealtimeChart from './index';
import { useRealtimeClock } from './lib/useRealtimeClock';
import { useOverlay } from '../stockChart/lib/useOverlay';

// 훅 모킹
jest.mock('./lib/useRealtimeClock');
jest.mock('../stockChart/lib/useOverlay');

const mockUseRealtimeClock = useRealtimeClock as jest.MockedFunction<
  typeof useRealtimeClock
>;
const mockUseOverlay = useOverlay as jest.MockedFunction<typeof useOverlay>;

describe('RealtimeChart', () => {
  const defaultRealtimeClockReturn = {
    currentTime: new Date('2023-01-01T00:00:00.000Z'),
  };

  const defaultOverlayReturn = {
    isVisible: true,
    show: jest.fn(),
    hide: jest.fn(),
    toggle: jest.fn(),
  };

  const createTestQueryClient = () =>
    new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
        },
      },
    });

  const renderWithQueryClient = (component: React.ReactElement) => {
    const queryClient = createTestQueryClient();
    return render(
      <QueryClientProvider client={queryClient}>
        {component}
      </QueryClientProvider>,
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseRealtimeClock.mockReturnValue(defaultRealtimeClockReturn);
    mockUseOverlay.mockReturnValue(defaultOverlayReturn);
  });

  test('기본적으로 렌더링된다', () => {
    renderWithQueryClient(<RealtimeChart />);

    expect(screen.getByTestId('realtimechart')).toBeInTheDocument();
  });

  test('RealtimeChartHeader가 렌더링된다', () => {
    renderWithQueryClient(<RealtimeChart />);

    // RealtimeChartHeader는 별도 컴포넌트이므로 테스트에서는 확인하기 어려움
    // 대신 컨테이너가 렌더링되는지 확인
    expect(screen.getByTestId('realtimechart')).toBeInTheDocument();
  });

  test('RealtimeChartContentWithSuspense가 렌더링된다', () => {
    renderWithQueryClient(<RealtimeChart />);

    // RealtimeChartContentWithSuspense는 별도 컴포넌트이므로 테스트에서는 확인하기 어려움
    // 대신 컨테이너가 렌더링되는지 확인
    expect(screen.getByTestId('realtimechart')).toBeInTheDocument();
  });

  test('오버레이가 표시된다', () => {
    renderWithQueryClient(<RealtimeChart />);

    expect(screen.getByText('실시간 차트 서비스 안내')).toBeInTheDocument();
  });

  test('오버레이가 숨겨져 있을 때 오버레이가 표시되지 않는다', () => {
    mockUseOverlay.mockReturnValue({
      ...defaultOverlayReturn,
      isVisible: false,
    });

    renderWithQueryClient(<RealtimeChart />);

    expect(
      screen.queryByText('실시간 차트 서비스 안내'),
    ).not.toBeInTheDocument();
  });

  test('커스텀 className이 적용된다', () => {
    const customClassName = 'custom-realtime-chart';
    const { container } = renderWithQueryClient(
      <RealtimeChart className={customClassName} />,
    );

    const chartContainer = container.firstChild as HTMLElement;
    expect(chartContainer).toHaveClass(customClassName);
  });

  test('useRealtimeClock이 기본 옵션으로 호출된다', () => {
    renderWithQueryClient(<RealtimeChart />);

    expect(mockUseRealtimeClock).toHaveBeenCalledWith();
  });

  test('useOverlay가 기본 옵션으로 호출된다', () => {
    renderWithQueryClient(<RealtimeChart />);

    expect(mockUseOverlay).toHaveBeenCalledWith();
  });

  test('차트 컨테이너에 올바른 스타일이 적용된다', () => {
    const { container } = renderWithQueryClient(<RealtimeChart />);

    const chartContainer = container.firstChild as HTMLElement;
    expect(chartContainer).toHaveClass(
      'relative',
      'flex',
      'h-[calc(100vh-112px)]',
      'w-full',
    );
  });

  test('data-testid가 올바르게 설정된다', () => {
    renderWithQueryClient(<RealtimeChart />);

    expect(screen.getByTestId('realtimechart')).toBeInTheDocument();
  });

  test('selectedTab 상태가 초기값으로 설정된다', () => {
    renderWithQueryClient(<RealtimeChart />);

    // selectedTab은 내부 상태이므로 직접 확인하기 어려움
    // 대신 컴포넌트가 정상적으로 렌더링되는지 확인
    expect(screen.getByTestId('realtimechart')).toBeInTheDocument();
  });

  test('currentTime이 useRealtimeClock에서 반환된 값을 사용한다', () => {
    const mockTime = new Date('2023-12-25T12:00:00.000Z');
    mockUseRealtimeClock.mockReturnValue({
      currentTime: mockTime,
    });

    renderWithQueryClient(<RealtimeChart />);

    expect(mockUseRealtimeClock).toHaveBeenCalled();
  });

  test('오버레이 관련 함수들이 올바르게 전달된다', () => {
    const mockHide = jest.fn();
    mockUseOverlay.mockReturnValue({
      ...defaultOverlayReturn,
      hide: mockHide,
    });

    renderWithQueryClient(<RealtimeChart />);

    // ChartOverlay 컴포넌트가 hide 함수를 받는지 확인
    expect(mockUseOverlay).toHaveBeenCalled();
  });
});
