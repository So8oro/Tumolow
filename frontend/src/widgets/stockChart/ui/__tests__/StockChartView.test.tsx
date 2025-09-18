import React from 'react';
import { render, screen } from '@testing-library/react';
import { StockChartView } from '../StockChartView';
import { TimeframeOption } from '../TimeframeSelector';

// Mock HighchartsReact
jest.mock('highcharts-react-official', () => {
  return function MockHighchartsReact({ options }: any) {
    return (
      <div
        data-testid="highcharts-react"
        data-options={JSON.stringify(options)}
      />
    );
  };
});

// Mock StockChartSkeleton
jest.mock('../Skeleton', () => {
  return function MockStockChartSkeleton() {
    return <div data-testid="stock-chart-skeleton">Loading...</div>;
  };
});

const mockTimeframeOptions: TimeframeOption[] = [
  { key: '1min', label: '1m' },
  { key: '5min', label: '5m' },
];

const mockChartOptions = {
  chart: { type: 'candlestick' },
  series: [{ type: 'candlestick', data: [] }],
};

describe('StockChartView', () => {
  const defaultProps = {
    isLoading: false,
    error: null,
    chartOptions: mockChartOptions,
    timeframeOptions: mockTimeframeOptions,
    selectedInterval: '1min',
    onIntervalChange: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('로딩 상태일 때 스켈레톤을 렌더링해야 한다', () => {
    render(<StockChartView {...defaultProps} isLoading={true} />);

    expect(screen.getByTestId('stock-chart-skeleton')).toBeInTheDocument();
    expect(screen.queryByTestId('highcharts-react')).not.toBeInTheDocument();
  });

  it('에러 상태일 때 에러 메시지를 렌더링해야 한다', () => {
    const error = new Error('차트 로딩 실패');
    render(<StockChartView {...defaultProps} error={error} />);

    expect(screen.getByText('차트 로딩 오류')).toBeInTheDocument();
    expect(screen.getByText('차트 로딩 실패')).toBeInTheDocument();
    expect(screen.queryByTestId('highcharts-react')).not.toBeInTheDocument();
  });

  it('정상 상태일 때 차트를 렌더링해야 한다', () => {
    render(<StockChartView {...defaultProps} />);

    expect(screen.getByTestId('highcharts-react')).toBeInTheDocument();
    expect(screen.getByText('차트')).toBeInTheDocument();
    expect(screen.getByText('1m')).toBeInTheDocument();
    expect(screen.getByText('5m')).toBeInTheDocument();
  });

  it('타임프레임 버튼이 올바르게 렌더링되어야 한다', () => {
    render(<StockChartView {...defaultProps} selectedInterval="5min" />);

    const button1m = screen.getByText('1m');
    const button5m = screen.getByText('5m');

    expect(button1m).toHaveClass('bg-gray-100', 'text-gray-700');
    expect(button5m).toHaveClass('bg-blue-500', 'text-white');
  });

  it('관심 버튼이 렌더링되어야 한다', () => {
    render(<StockChartView {...defaultProps} />);

    expect(screen.getByText('관심')).toBeInTheDocument();
  });

  it('차트 옵션이 올바르게 전달되어야 한다', () => {
    render(<StockChartView {...defaultProps} />);

    const chartElement = screen.getByTestId('highcharts-react');
    const options = JSON.parse(
      chartElement.getAttribute('data-options') || '{}',
    );

    expect(options.chart.type).toBe('candlestick');
    expect(options.series[0].type).toBe('candlestick');
  });

  it('커스텀 className을 적용해야 한다', () => {
    const customClass = 'custom-chart';
    render(<StockChartView {...defaultProps} className={customClass} />);

    // 최상위 컨테이너에서 className을 확인
    const container = screen
      .getByTestId('highcharts-react')
      .closest(`.${customClass}`);
    expect(container).toBeInTheDocument();
  });

  it('차트 참조가 올바르게 전달되어야 한다', () => {
    const chartRef = React.createRef();
    render(<StockChartView {...defaultProps} chartRef={chartRef} />);

    expect(chartRef.current).toBeDefined();
  });

  it('접근성을 위한 적절한 구조를 가져야 한다', () => {
    render(<StockChartView {...defaultProps} />);

    const heading = screen.getByRole('heading', { level: 3 });
    expect(heading).toHaveTextContent('차트');

    const buttons = screen.getAllByRole('button');
    expect(buttons.length).toBeGreaterThan(0);
  });
});
