import { render, screen } from '@testing-library/react';
import RecentSidebarContentSkeleton from '../ui/RecentSidebarContentSkeleton';
describe('RecentSidebarContentSkeleton', () => {
  test('RecentSidebarContentSkeleton 스켈레톤이 올바르게 렌더링된다', () => {
    render(<RecentSidebarContentSkeleton />);

    expect(
      screen.getByRole('region', { name: '최근 본 주식' }),
    ).toBeInTheDocument();

    const skeletonLines = screen.getAllByRole('line');
    expect(skeletonLines.length).toBeGreaterThan(0);

    const skeletonItems = screen.getAllByRole('region', {
      name: '최근 본 주식 리스트',
    });
    expect(skeletonItems).toHaveLength(1);
  });

  test('RecentSidebarContentSkeleton 올바른 접근성 속성을 가진다', () => {
    render(<RecentSidebarContentSkeleton />);

    expect(
      screen.getByRole('region', { name: '최근 본 주식' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('region', { name: '최근 본 주식 리스트' }),
    ).toBeInTheDocument();
  });

  test('RecentSidebarContentSkeleton 스켈레톤 애니메이션이 적용된다', () => {
    render(<RecentSidebarContentSkeleton />);

    const animatedElements = screen.getAllByRole('line');
    animatedElements.forEach(element => {
      expect(element).toHaveClass('animate-pulse');
    });
  });
});
