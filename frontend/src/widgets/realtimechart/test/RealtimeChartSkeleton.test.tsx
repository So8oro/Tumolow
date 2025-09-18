import { render, screen } from '@testing-library/react';
import RealtimeChartSkeleton from '../ui/RealtimeChartSkeleton';

describe('RealtimeChartSkeleton', () => {
  test('RealtimeChartSkeleton이 렌더링된다', () => {
    render(<RealtimeChartSkeleton />);
    
    expect(screen.getByLabelText('realtime-chart-skeleton')).toBeInTheDocument();
    expect(screen.getByLabelText('주식 데이터 스켈레톤')).toBeInTheDocument();
  });

  test('테이블 헤더 스켈레톤이 렌더링된다', () => {
    render(<RealtimeChartSkeleton />);
    
    const table = screen.getByLabelText('주식 데이터 스켈레톤');
    expect(table).toBeInTheDocument();
    expect(table).toHaveClass('w-full', 'table-fixed', 'min-w-[600px]');
  });

  test('10개의 행 스켈레톤이 렌더링된다', () => {
    render(<RealtimeChartSkeleton />);
    
    const tableBody = screen.getByLabelText('주식 데이터 스켈레톤').querySelector('tbody');
    const rows = tableBody?.querySelectorAll('tr');
    expect(rows).toHaveLength(10);
  });

  test('각 행에 올바른 스켈레톤 요소들이 있다', () => {
    render(<RealtimeChartSkeleton />);
    
    const tableBody = screen.getByLabelText('주식 데이터 스켈레톤').querySelector('tbody');
    const firstRow = tableBody?.querySelector('tr');
    
    // 즐겨찾기 버튼 스켈레톤
    expect(firstRow?.querySelector('.w-3\\.5.h-3\\.5')).toBeInTheDocument();
    
    // 순위 스켈레톤
    expect(firstRow?.querySelector('.h-3.w-5')).toBeInTheDocument();
    
    // 종목 아이콘 스켈레톤
    expect(firstRow?.querySelector('.w-6.h-6')).toBeInTheDocument();
    
    // 종목명 스켈레톤
    expect(firstRow?.querySelector('.h-4.w-20')).toBeInTheDocument();
  });

  test('페이지네이션 스켈레톤이 렌더링된다', () => {
    render(<RealtimeChartSkeleton />);
    
    const paginationContainer = screen.getByLabelText('realtime-chart-skeleton').querySelector('.border-t');
    expect(paginationContainer).toBeInTheDocument();
    
    // 페이지 번호 스켈레톤들 (5개)
    const pageSkeletons = paginationContainer?.querySelectorAll('.w-7.h-7');
    expect(pageSkeletons).toHaveLength(7); // 5개 페이지 번호 + 이전/다음 버튼
  });

  test('모든 스켈레톤 요소에 animate-pulse 클래스가 있다', () => {
    render(<RealtimeChartSkeleton />);
    
    const pulseElements = screen.getByLabelText('realtime-chart-skeleton').querySelectorAll('.animate-pulse');
    expect(pulseElements.length).toBeGreaterThan(0);
  });

  test('올바른 컬럼 구조를 가진다', () => {
    render(<RealtimeChartSkeleton />);
    
    const table = screen.getByLabelText('주식 데이터 스켈레톤');
    const colgroup = table.querySelector('colgroup');
    const cols = colgroup?.querySelectorAll('col');
    
    expect(cols).toHaveLength(3);
    expect(cols?.[0]).toHaveAttribute('style', "width: 54%;");
    expect(cols?.[1]).toHaveAttribute('style', "width: 23%;");
    expect(cols?.[2]).toHaveAttribute('style', "width: 23%;");
  });

  test('테이블 헤더 스켈레톤이 올바르게 렌더링된다', () => {
    render(<RealtimeChartSkeleton />);
    
    const table = screen.getByLabelText('주식 데이터 스켈레톤');
    const thead = table.querySelector('thead');
    const headerCells = thead?.querySelectorAll('th');
    
    expect(headerCells).toHaveLength(3);
    
    // 첫 번째 헤더 셀 (종목)
    expect(headerCells?.[0]).toHaveClass('text-left');
    expect(headerCells?.[0].querySelector('.h-3.w-8')).toBeInTheDocument();
    
    // 두 번째 헤더 셀 (현재가)
    expect(headerCells?.[1]).toHaveClass('text-right');
    expect(headerCells?.[1].querySelector('.h-3.w-12')).toBeInTheDocument();
    
    // 세 번째 헤더 셀 (등락률)
    expect(headerCells?.[2]).toHaveClass('text-right');
    expect(headerCells?.[2].querySelector('.h-3.w-16')).toBeInTheDocument();
  });
});
