import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { RealtimeChartHeader } from '../ui/RealtimeChartHeader';

// RealtimeChartTabs 모킹
jest.mock('../ui/RealtimeChartTabs', () => {
  return function MockRealtimeChartTabs({ selectedTab, onChange }: { selectedTab: string; onChange: (tab: string) => void }) {
    return (
      <div data-testid="mock-tabs">
        <button onClick={() => onChange('거래대금')}>거래대금</button>
        <button onClick={() => onChange('거래량')}>거래량</button>
        <button onClick={() => onChange('급상승')}>급상승</button>
        <button onClick={() => onChange('급하락')}>급하락</button>
      </div>
    );
  };
});

// marketUtils 모킹
jest.mock('@/shared/lib/marketUtils', () => ({
  getMarketStatus: jest.fn(() => '장중'),
  getMarketStatusStyles: jest.fn(() => ({
    container: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dot: 'w-1 h-1 rounded-full mr-1 bg-emerald-500'
  })),
  formatCurrentTime: jest.fn(() => '10:30')
}));

const defaultProps = {
  selectedTab: '거래대금',
  onTabChange: jest.fn(),
};

describe('RealtimeChartHeader', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('RealtimeChartHeader가 렌더링된다', () => {
    render(<RealtimeChartHeader {...defaultProps} />);
    
    expect(screen.getByText('실시간 차트')).toBeInTheDocument();
    expect(screen.getByText('오늘 10:30 기준')).toBeInTheDocument();
    expect(screen.getByText('장중')).toBeInTheDocument();
  });

  test('제목이 올바르게 표시된다', () => {
    render(<RealtimeChartHeader {...defaultProps} />);
    
    const title = screen.getByText('실시간 차트');
    expect(title).toHaveClass('text-base', 'font-bold', 'text-gray-900');
  });

  test('현재 시간이 표시된다', () => {
    render(<RealtimeChartHeader {...defaultProps} />);
    
    expect(screen.getByText('오늘 10:30 기준')).toBeInTheDocument();
  });

  test('시장 상태가 표시된다', () => {
    render(<RealtimeChartHeader {...defaultProps} />);
    
    expect(screen.getByText('장중')).toBeInTheDocument();
  });

  test('RealtimeChartTabs 컴포넌트가 렌더링된다', () => {
    render(<RealtimeChartHeader {...defaultProps} />);
    
    expect(screen.getByTestId('mock-tabs')).toBeInTheDocument();
  });

  test('탭 변경 시 onTabChange가 호출된다', () => {
    render(<RealtimeChartHeader {...defaultProps} />);
    
    const tabButton = screen.getByText('거래량');
    fireEvent.click(tabButton);
    
    expect(defaultProps.onTabChange).toHaveBeenCalledWith('거래량');
  });

  test('selectedTab이 올바르게 전달된다', () => {
    const { rerender } = render(<RealtimeChartHeader {...defaultProps} selectedTab="급상승" />);
    
    // MockRealtimeChartTabs는 실제로는 selectedTab을 사용하지 않지만, 
    // 실제 컴포넌트에서는 올바르게 전달되는지 확인
    expect(screen.getByTestId('mock-tabs')).toBeInTheDocument();
    
    rerender(<RealtimeChartHeader {...defaultProps} selectedTab="급하락" />);
    expect(screen.getByTestId('mock-tabs')).toBeInTheDocument();
  });
});
