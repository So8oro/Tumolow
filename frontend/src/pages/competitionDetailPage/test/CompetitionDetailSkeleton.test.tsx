import { render, screen } from '@testing-library/react';
import CompetitionDetailSkeleton from '../ui/CompetitionDetailSkeleton';

describe('CompetitionDetailSkeleton', () => {
  test('스켈레톤이 올바르게 렌더링된다', () => {
    render(<CompetitionDetailSkeleton />);

    expect(screen.getByLabelText('대회 상세 페이지')).toBeInTheDocument();
  });

  test('스켈레톤 요소들이 렌더링된다', () => {
    render(<CompetitionDetailSkeleton />);

    // 스켈레톤 요소들이 있는지 확인 (animate-pulse 클래스를 가진 요소들)
    const skeletonElements = document.querySelectorAll('.animate-pulse');
    expect(skeletonElements.length).toBeGreaterThan(0);
  });
});
