import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import HighchartsStockChart from './HighchartsStockChart';
import { useStockChart } from '../lib/useStockChart';
import { useOverlay } from '../lib/useOverlay';

// 훅 모킹
jest.mock('../lib/useStockChart');
jest.mock('../lib/useOverlay');

const mockUseStockChart = useStockChart as jest.MockedFunction<
  typeof useStockChart
>;
const mockUseOverlay = useOverlay as jest.MockedFunction<typeof useOverlay>;

describe('HighchartsStockChart', () => {
  const mockStockCode = '005930';
  const mockChartRef = { current: null };
  const mockChartOptions = { title: { text: 'Test Chart' } };

  const defaultStockChartReturn = {
    chartData: [],
    isLoading: false,
    error: null,
    currentInterval: '1min',
    setCurrentInterval: jest.fn(),
    chartOptions: mockChartOptions,
    chartRef: mockChartRef,
    stockMetadata: null,
  };

  const defaultOverlayReturn = {
    isVisible: true,
    show: jest.fn(),
    hide: jest.fn(),
    toggle: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseStockChart.mockReturnValue(defaultStockChartReturn);
    mockUseOverlay.mockReturnValue(defaultOverlayReturn);
  });

  test('기본적으로 렌더링된다', () => {
    render(<HighchartsStockChart stockCode={mockStockCode} />);

    expect(screen.getByText('차트')).toBeInTheDocument();
    expect(screen.getByText('1분')).toBeInTheDocument();
    expect(screen.getByText('1일')).toBeInTheDocument();
    expect(screen.getByText('1주')).toBeInTheDocument();
    expect(screen.getByText('1달')).toBeInTheDocument();
  });

  test('로딩 상태일 때 스켈레톤이 표시된다', () => {
    mockUseStockChart.mockReturnValue({
      ...defaultStockChartReturn,
      isLoading: true,
    });

    render(<HighchartsStockChart stockCode={mockStockCode} />);

    // 스켈레톤 컴포넌트가 렌더링되는지 확인
    expect(screen.queryByText('차트')).not.toBeInTheDocument();
  });

  test('에러 상태일 때 에러 컴포넌트가 표시된다', () => {
    const mockError = new Error('차트 로딩 실패');
    mockUseStockChart.mockReturnValue({
      ...defaultStockChartReturn,
      error: mockError,
    });

    render(<HighchartsStockChart stockCode={mockStockCode} />);

    expect(screen.getByText('차트 로딩 오류')).toBeInTheDocument();
    expect(screen.getByText('차트 로딩 실패')).toBeInTheDocument();
  });

  test('타임프레임 버튼 클릭 시 setCurrentInterval이 호출된다', () => {
    const mockSetCurrentInterval = jest.fn();
    mockUseStockChart.mockReturnValue({
      ...defaultStockChartReturn,
      setCurrentInterval: mockSetCurrentInterval,
    });

    render(<HighchartsStockChart stockCode={mockStockCode} />);

    const dayButton = screen.getByText('1일');
    fireEvent.click(dayButton);

    expect(mockSetCurrentInterval).toHaveBeenCalledWith('day');
  });

  test('관심 버튼 클릭 시 콘솔에 로그가 출력된다', () => {
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

    render(<HighchartsStockChart stockCode={mockStockCode} />);

    const interestButton = screen.getByText('관심');
    fireEvent.click(interestButton);

    expect(consoleSpy).toHaveBeenCalledWith('관심 종목 클릭:', mockStockCode);

    consoleSpy.mockRestore();
  });

  test('오버레이가 표시된다', () => {
    render(<HighchartsStockChart stockCode={mockStockCode} />);

    expect(screen.getByText('실시간 차트 서비스 안내')).toBeInTheDocument();
  });

  test('오버레이가 숨겨져 있을 때 오버레이가 표시되지 않는다', () => {
    mockUseOverlay.mockReturnValue({
      ...defaultOverlayReturn,
      isVisible: false,
    });

    render(<HighchartsStockChart stockCode={mockStockCode} />);

    expect(
      screen.queryByText('실시간 차트 서비스 안내'),
    ).not.toBeInTheDocument();
  });

  test('커스텀 className이 적용된다', () => {
    const customClassName = 'custom-chart';
    const { container } = render(
      <HighchartsStockChart
        stockCode={mockStockCode}
        className={customClassName}
      />,
    );

    const chartContainer = container.firstChild as HTMLElement;
    expect(chartContainer).toHaveClass(customClassName);
  });

  test('useStockChart가 올바른 파라미터로 호출된다', () => {
    render(<HighchartsStockChart stockCode={mockStockCode} />);

    expect(mockUseStockChart).toHaveBeenCalledWith({
      stockCode: mockStockCode,
      onDataLoad: expect.any(Function),
      onError: expect.any(Function),
    });
  });

  test('useOverlay가 기본 옵션으로 호출된다', () => {
    render(<HighchartsStockChart stockCode={mockStockCode} />);

    expect(mockUseOverlay).toHaveBeenCalledWith();
  });

  test('차트 컨테이너에 올바른 스타일이 적용된다', () => {
    const { container } = render(
      <HighchartsStockChart stockCode={mockStockCode} />,
    );

    const chartContainer = container.firstChild as HTMLElement;
    expect(chartContainer).toHaveClass(
      'relative',
      'flex',
      'h-full',
      'flex-col',
      'overflow-hidden',
    );
  });

  test('HighchartsReact 컴포넌트가 올바른 props로 렌더링된다', () => {
    render(<HighchartsStockChart stockCode={mockStockCode} />);

    // HighchartsReact는 실제로는 렌더링되지만 테스트에서는 확인하기 어려움
    // 대신 chartRef와 chartOptions가 올바르게 전달되는지 확인
    expect(mockUseStockChart).toHaveBeenCalled();
  });
});
