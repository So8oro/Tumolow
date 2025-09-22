import { render, screen } from '@testing-library/react';
import RealtimeSidebarContentSkeleton from '@/widgets/sidebar/ui/RealtimeSidebarContentSkeleton';

describe('RealtimeSidebarContentSkeleton', () => {
  beforeEach(() => {
    render(<RealtimeSidebarContentSkeleton />);
  });

  test('RealtimeSidebarContentSkeleton 컴포넌트가 올바르게 렌더링된다', () => {
    expect(screen.getByRole('region')).toBeInTheDocument();
    expect(
      screen.getByLabelText('실시간 주식 Top 10 로딩 중'),
    ).toBeInTheDocument();
  });

  test('RealtimeSidebarContentSkeleton 올바른 aria-label을 가진다', () => {
    const region = screen.getByRole('region');
    expect(region).toHaveAttribute('aria-label', '실시간 주식 Top 10 로딩 중');
  });

  test('RealtimeSidebarContentSkeleton 종목 리스트 영역에 올바른 aria-label을 가진다', () => {
    const stockList = screen.getByLabelText('실시간 주식 리스트 로딩 중');
    expect(stockList).toBeInTheDocument();
  });

  test('RealtimeSidebarContentSkeleton 헤더 영역의 스켈레톤이 렌더링된다', () => {
    const headerSkeleton = screen
      .getByRole('region')
      .querySelector('.h-6.w-16.animate-pulse');
    expect(headerSkeleton).toBeInTheDocument();
  });

  test('RealtimeSidebarContentSkeleton 설명 텍스트 영역의 스켈레톤이 렌더링된다', () => {
    const skeletonLines = screen.getAllByRole('line');
    expect(skeletonLines.length).toBeGreaterThan(0);
  });

  test('RealtimeSidebarContentSkeleton 셀렉트 박스 스켈레톤이 렌더링된다', () => {
    const selectSkeleton = screen
      .getByRole('region')
      .querySelector('.h-10.w-full.animate-pulse');
    expect(selectSkeleton).toBeInTheDocument();
  });

  test('RealtimeSidebarContentSkeleton 10개의 주식 아이템 스켈레톤이 렌더링된다', () => {
    const stockItems = screen
      .getByRole('region')
      .querySelectorAll('.mb-3.flex.items-center.justify-between.gap-3');
    expect(stockItems).toHaveLength(10);
  });

  test('RealtimeSidebarContentSkeleton 각 주식 아이템에 아바타, 주식명과 가격 스켈레톤이 포함되어 있다', () => {
    const firstStockItem = screen
      .getByRole('region')
      .querySelector('.mb-3.flex.items-center.justify-between.gap-3');

    const avatarSkeleton = firstStockItem?.querySelector(
      '.h-8.w-8.animate-pulse.rounded-full',
    );
    expect(avatarSkeleton).toBeInTheDocument();
    const stockNameSkeleton = firstStockItem?.querySelector('[role="line"]');
    expect(stockNameSkeleton).toBeInTheDocument();

    const priceSkeletons = firstStockItem?.querySelectorAll(
      '.flex.flex-col.items-end [role="line"], .flex.flex-col.items-end .h-3.animate-pulse',
    );
    expect(priceSkeletons).toHaveLength(2);
  });

  test('RealtimeSidebarContentSkeleton 올바른 CSS 클래스가 적용되어 있다', () => {
    const container = screen.getByRole('region');
    expect(container).toHaveClass('space-y-1', 'p-4');

    const headerSection = container.querySelector(
      '.mb-6.flex.items-center.gap-3.border-b.border-gray-200.pb-4',
    );
    expect(headerSection).toBeInTheDocument();

    const descriptionSection = container.querySelector('.mb-4.flex');
    expect(descriptionSection).toBeInTheDocument();
  });

  test('RealtimeSidebarContentSkeleton 스켈레톤 아이템들이 올바른 개수로 렌더링된다', () => {
    const skeletonLines = screen
      .getByRole('region')
      .querySelectorAll('[role="line"]');
    const customSkeletons = screen
      .getByRole('region')
      .querySelectorAll('.animate-pulse.bg-gray-200');

    expect(skeletonLines).toHaveLength(20);
    expect(customSkeletons).toHaveLength(43);
  });
});
