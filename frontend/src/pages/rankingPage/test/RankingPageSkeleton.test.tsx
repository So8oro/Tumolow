import { render, screen } from '@testing-library/react';
import RankingPageSkeleton from '@/pages/rankingPage/ui/RankingPageSkeleton';

// 스켈레톤 컴포넌트들을 모킹
jest.mock('@/pages/rankingPage/ui/RankingHeaderSkeleton', () => {
  return function MockRankingHeaderSkeleton() {
    return (
      <div data-testid="ranking-header-skeleton">RankingHeaderSkeleton</div>
    );
  };
});

jest.mock('@/pages/rankingPage/ui/RankingListSkeleton', () => {
  return function MockRankingListSkeleton() {
    return <div data-testid="ranking-list-skeleton">RankingListSkeleton</div>;
  };
});

describe('RankingPageSkeleton', () => {
  test('페이지 스켈레톤이 올바르게 렌더링된다', () => {
    render(<RankingPageSkeleton />);

    expect(screen.getByLabelText('현재 랭킹 페이지')).toBeInTheDocument();
  });

  test('메인 컨테이너가 렌더링된다', () => {
    render(<RankingPageSkeleton />);
    const mainContainer = screen.getByLabelText('현재 랭킹 페이지');
    expect(mainContainer).toBeInTheDocument();
  });

  test('RankingHeaderSkeleton이 렌더링된다', () => {
    render(<RankingPageSkeleton />);

    expect(screen.getByTestId('ranking-header-skeleton')).toBeInTheDocument();
  });

  test('RankingListSkeleton이 렌더링된다', () => {
    render(<RankingPageSkeleton />);

    expect(screen.getByTestId('ranking-list-skeleton')).toBeInTheDocument();
  });

  test('컴포넌트 구조가 올바르다', () => {
    render(<RankingPageSkeleton />);
    const mainElement = screen.getByLabelText('현재 랭킹 페이지');
    expect(mainElement).toBeInTheDocument();
    expect(mainElement.tagName).toBe('MAIN');
  });
});
