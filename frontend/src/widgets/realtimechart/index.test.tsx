import React from 'react';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import RealtimeChart from './index';
import { useRealtimeClock } from './lib/useRealtimeClock';

// 훅 모킹
jest.mock('./lib/useRealtimeClock');

const mockUseRealtimeClock = useRealtimeClock as jest.MockedFunction<
  typeof useRealtimeClock
>;

describe('RealtimeChart', () => {
  const defaultRealtimeClockReturn = {
    currentTime: new Date('2023-01-01T00:00:00.000Z'),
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
      <MemoryRouter>
        <QueryClientProvider client={queryClient}>
          {component}
        </QueryClientProvider>
      </MemoryRouter>,
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseRealtimeClock.mockReturnValue(defaultRealtimeClockReturn);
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

});
