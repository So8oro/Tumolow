import { render, screen } from '@testing-library/react';
import InterestSidebarContentSkeleton from '../ui/InterestSidebarContentSkeleton';

describe('InterestSidebarContentSkeleton', () => {
  test('InterestSidebarContentSkeleton 스켈레톤이 올바르게 렌더링된다', () => {
    render(<InterestSidebarContentSkeleton />);

    expect(
      screen.getByRole('region', { name: '관심 주식' }),
    ).toBeInTheDocument();

    const skeletonLines = screen.getAllByRole('line');
    expect(skeletonLines.length).toBeGreaterThan(0);

    const skeletonItems = screen.getAllByRole('region', {
      name: '관심 종목 리스트',
    });
    expect(skeletonItems).toHaveLength(1);
  });

  test('InterestSidebarContentSkeleton 올바른 접근성 속성을 가진다', () => {
    render(<InterestSidebarContentSkeleton />);

    expect(
      screen.getByRole('region', { name: '관심 주식' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('region', { name: '관심 종목 리스트' }),
    ).toBeInTheDocument();
  });

  test('InterestSidebarContentSkeleton 스켈레톤 애니메이션이 적용된다', () => {
    render(<InterestSidebarContentSkeleton />);

    const animatedElements = screen.getAllByRole('line');
    animatedElements.forEach(element => {
      expect(element).toHaveClass('animate-pulse');
    });
  });
});
