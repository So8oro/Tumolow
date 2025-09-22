import { render, screen } from '@testing-library/react';
import CompetitionDetailRanking from '../ui/CompetitionDetailRanking';
import {
  CompetitionDetailUser,
  CompetitionDetailMy,
} from '@/entities/competition/model/response';

const mockRankings: CompetitionDetailUser[] = [
  {
    rank: 1,
    userId: 1,
    nickname: '투자왕',
    totalAssets: 2000000,
    returnRate: 25.5,
  },
  {
    rank: 2,
    userId: 2,
    nickname: '주식고수',
    totalAssets: 1800000,
    returnRate: 20.3,
  },
];

const mockMyRanking: CompetitionDetailMy = {
  rank: 5,
  totalAssets: 1300000,
  returnRate: 10.2,
};

describe('CompetitionDetailRanking', () => {
  test('대회 결과가 올바르게 렌더링된다', () => {
    render(
      <CompetitionDetailRanking
        rankings={mockRankings}
        myRanking={mockMyRanking}
        baseTime={1649519654379}
      />,
    );

    expect(screen.getByText('대회 결과')).toBeInTheDocument();
    expect(screen.getByText('투자왕')).toBeInTheDocument();
    expect(screen.getByText('주식고수')).toBeInTheDocument();
  });

  test('내 순위가 올바르게 표시된다', () => {
    render(
      <CompetitionDetailRanking
        rankings={mockRankings}
        myRanking={mockMyRanking}
        baseTime={1649519654379}
      />,
    );

    expect(screen.getByText('내 순위')).toBeInTheDocument();
    expect(screen.getByText('나')).toBeInTheDocument();
  });

  test('참가하지 않은 경우 메시지가 표시된다', () => {
    render(
      <CompetitionDetailRanking
        rankings={mockRankings}
        myRanking={undefined}
        baseTime={1649519654379}
      />,
    );

    expect(screen.getByText('내 순위')).toBeInTheDocument();
    expect(
      screen.getByText('이 대회에 참가하지 않았습니다'),
    ).toBeInTheDocument();
  });

  test('결과가 없을 때 메시지가 표시된다', () => {
    render(
      <CompetitionDetailRanking
        rankings={[]}
        myRanking={undefined}
        baseTime={1649519654379}
      />,
    );

    expect(screen.getByText('대회 결과가 없습니다.')).toBeInTheDocument();
  });

  test('기준 시간이 없을 때도 올바르게 렌더링된다', () => {
    render(
      <CompetitionDetailRanking
        rankings={mockRankings}
        myRanking={mockMyRanking}
        baseTime={undefined}
      />,
    );

    expect(screen.getByText('대회 결과')).toBeInTheDocument();
    expect(screen.queryByText('기준 시간:')).not.toBeInTheDocument();
  });
});
