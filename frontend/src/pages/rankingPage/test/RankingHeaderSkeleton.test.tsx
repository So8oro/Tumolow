import { render, screen } from '@testing-library/react';
import RankingHeaderSkeleton from '@/pages/rankingPage/ui/RankingHeaderSkeleton';

describe('RankingHeaderSkeleton', () => {
  test('스켈레톤 헤더가 올바르게 렌더링된다', () => {
    render(<RankingHeaderSkeleton />);

    expect(screen.getByLabelText('순위 헤더')).toBeInTheDocument();
  });

  test('스켈레톤 요소들이 렌더링된다', () => {
    render(<RankingHeaderSkeleton />);
    expect(screen.getByLabelText('순위 헤더')).toBeInTheDocument();
  });

  test('색상 가이드 스켈레톤들이 렌더링된다', () => {
    render(<RankingHeaderSkeleton />);
    const colorGuideContainer = screen
      .getByLabelText('순위 헤더')
      .querySelector('.mt-4.flex.items-center.gap-6');
    const colorGuideItems = colorGuideContainer?.querySelectorAll(
      '.flex.items-center.gap-2',
    );
    expect(colorGuideItems).toHaveLength(3);
  });
});
