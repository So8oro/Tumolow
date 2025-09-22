import { render, screen } from '@testing-library/react';
import RankingListSkeleton from '@/pages/rankingPage/ui/RankingListSkeleton';

describe('RankingListSkeleton', () => {
  test('스켈레톤 목록이 올바르게 렌더링된다', () => {
    render(<RankingListSkeleton />);

    expect(screen.getByLabelText('순위 목록')).toBeInTheDocument();
  });

  test('헤더 섹션이 렌더링된다', () => {
    render(<RankingListSkeleton />);
    const headerSection = screen
      .getByLabelText('순위 목록')
      .querySelector('div:first-child');
    expect(headerSection).toBeInTheDocument();
  });

  test('10개의 랭킹 카드 스켈레톤이 렌더링된다', () => {
    render(<RankingListSkeleton />);
    const rankingListContainer = screen.getByLabelText('순위 목록');
    const rankingCards =
      rankingListContainer.querySelectorAll('.animate-pulse');
    expect(rankingCards.length).toBeGreaterThanOrEqual(10);
  });

  test('랭킹 카드 스켈레톤들이 렌더링된다', () => {
    render(<RankingListSkeleton />);
    const firstCard = screen
      .getByLabelText('순위 목록')
      .querySelector('div:nth-child(2) > div:first-child');
    expect(firstCard).toBeInTheDocument();
  });

  test('내 순위 섹션이 렌더링된다', () => {
    render(<RankingListSkeleton />);
    const myRankingSection = screen
      .getByLabelText('순위 목록')
      .querySelector('div:last-child');
    expect(myRankingSection).toBeInTheDocument();
  });
});
