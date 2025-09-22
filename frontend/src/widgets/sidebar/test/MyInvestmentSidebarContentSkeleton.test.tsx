import { render, screen } from '@testing-library/react';
import MyInvestmentSidebarContentSkeleton from '@/widgets/sidebar/ui/MyInvestmentSidebarContentSkeleton';

describe('MyInvestmentSidebarContentSkeleton', () => {
  test('MyInvestmentSidebarContentSkeleton 스켈레톤 컴포넌트가 올바르게 렌더링된다', () => {
    render(<MyInvestmentSidebarContentSkeleton />);

    expect(screen.getByRole('region')).toBeInTheDocument();

    const skeletonLines = screen.getAllByRole('line');
    expect(skeletonLines.length).toBeGreaterThan(0);

    const toggleButtons = screen
      .getAllByRole('generic')
      .filter(
        element =>
          element.className.includes('animate-pulse') &&
          element.className.includes('rounded'),
      );
    expect(toggleButtons.length).toBeGreaterThan(0);

    const stockItems = screen
      .getAllByRole('generic')
      .filter(element => element.className.includes('hover:bg-accent/50'));
    expect(stockItems).toHaveLength(3);
  });

  test('MyInvestmentSidebarContentSkeleton 올바른 aria-label을 가진다', () => {
    render(<MyInvestmentSidebarContentSkeleton />);

    const region = screen.getByRole('region');
    expect(region).toHaveAttribute('aria-label', '내 투자');
  });

  test('MyInvestmentSidebarContentSkeleton 종목 리스트 영역에 올바른 aria-label을 가진다', () => {
    render(<MyInvestmentSidebarContentSkeleton />);

    const stockList = screen.getByLabelText('내 투자 종목 리스트');
    expect(stockList).toBeInTheDocument();
  });
});
