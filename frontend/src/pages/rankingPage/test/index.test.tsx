jest.mock('@/entities/ranking/model/hooks');
import { render, screen } from '@testing-library/react';
import RankingPage from '@/pages/rankingPage/page/index';
import { QueryProvider } from '@/app/providers/QueryProvider';
import { useCurrentRanking } from '@/entities/ranking/model/hooks';
import { mockRankingData } from '@/entities/ranking/model/constants';

describe('RankingPage', () => {
  beforeEach(() => {
    (useCurrentRanking as jest.Mock).mockReturnValue({
      data: mockRankingData,
    });

    render(
      <QueryProvider>
        <RankingPage />
      </QueryProvider>,
    );
  });

  test('RankingPage의 메인 래퍼가 aria-label과 함께 렌더링된다.', () => {
    expect(screen.getByLabelText('현재 랭킹 페이지')).toBeInTheDocument();
  });

  test('RankingHeader가 aria-label과 함께 렌더링된다.', () => {
    expect(screen.getByLabelText('순위 헤더')).toBeInTheDocument();
  });

  test('RankingList가 aria-label과 함께 렌더링된다.', () => {
    expect(screen.getByLabelText('순위 목록')).toBeInTheDocument();
  });
});
