import { render, screen } from '@testing-library/react';
import RankingList from '@/pages/rankingPage/ui/RankingList';
import { RankingUser, MyRanking } from '@/entities/ranking/model/response';

const mockRankings: RankingUser[] = [
  {
    rank: 1,
    userId: 1,
    nickname: '1등유저',
    totalAssets: 2000000,
    returnRate: 25.5,
  },
  {
    rank: 2,
    userId: 2,
    nickname: '2등유저',
    totalAssets: 1800000,
    returnRate: 20.3,
  },
  {
    rank: 3,
    userId: 3,
    nickname: '3등유저',
    totalAssets: 1600000,
    returnRate: 15.7,
  },
];

const mockMyRanking: MyRanking = {
  rank: 15,
  totalAssets: 1000000,
  returnRate: 10.2,
};

const mockBaseTime = 1703123456789; // 2023-12-21 12:34:16

describe('RankingList', () => {
  test('순위 목록이 올바르게 렌더링된다', () => {
    render(
      <RankingList
        rankings={mockRankings}
        myRanking={mockMyRanking}
        baseTime={mockBaseTime}
      />,
    );

    expect(screen.getByLabelText('순위 목록')).toBeInTheDocument();
    expect(screen.getByText('상위 10명')).toBeInTheDocument();
  });

  test('기준 시간이 올바르게 포맷팅되어 표시된다', () => {
    render(
      <RankingList
        rankings={mockRankings}
        myRanking={mockMyRanking}
        baseTime={mockBaseTime}
      />,
    );

    expect(screen.getByText(/기준 시간:/)).toBeInTheDocument();
    expect(screen.getByText(/2023년 12월 21일/)).toBeInTheDocument();
  });

  test('랭킹 사용자들이 올바르게 렌더링된다', () => {
    render(
      <RankingList
        rankings={mockRankings}
        myRanking={mockMyRanking}
        baseTime={mockBaseTime}
      />,
    );

    expect(screen.getByText('1등유저')).toBeInTheDocument();
    expect(screen.getByText('2등유저')).toBeInTheDocument();
    expect(screen.getByText('3등유저')).toBeInTheDocument();
  });

  test('내 순위가 10위 이내일 때 별도 섹션이 표시되지 않는다', () => {
    const myRankingInTop10: MyRanking = {
      rank: 5,
      totalAssets: 1500000,
      returnRate: 18.5,
    };

    render(
      <RankingList
        rankings={mockRankings}
        myRanking={myRankingInTop10}
        baseTime={mockBaseTime}
      />,
    );

    expect(screen.queryByText('내 순위')).not.toBeInTheDocument();
  });

  test('내 순위가 10위 밖일 때 별도 섹션이 표시된다', () => {
    render(
      <RankingList
        rankings={mockRankings}
        myRanking={mockMyRanking}
        baseTime={mockBaseTime}
      />,
    );

    expect(screen.getByText('내 순위')).toBeInTheDocument();
    expect(screen.getByText('나')).toBeInTheDocument();
  });

  test('내 순위 카드가 올바른 props로 렌더링된다', () => {
    render(
      <RankingList
        rankings={mockRankings}
        myRanking={mockMyRanking}
        baseTime={mockBaseTime}
      />,
    );

    // 내 순위 카드의 내용 확인
    expect(screen.getByText('나')).toBeInTheDocument();
    expect(screen.getByText('₩1,000,000')).toBeInTheDocument();
    expect(screen.getByText('+10.20%')).toBeInTheDocument();
  });

  test('내 순위 카드가 올바르게 표시된다', () => {
    render(
      <RankingList
        rankings={mockRankings}
        myRanking={mockMyRanking}
        baseTime={mockBaseTime}
      />,
    );
    expect(screen.getByText('나')).toBeInTheDocument();
  });

  test('빈 랭킹 배열일 때도 올바르게 렌더링된다', () => {
    render(
      <RankingList
        rankings={[]}
        myRanking={mockMyRanking}
        baseTime={mockBaseTime}
      />,
    );

    expect(screen.getByLabelText('순위 목록')).toBeInTheDocument();
    expect(screen.getByText('상위 10명')).toBeInTheDocument();
  });

  test('내 순위 섹션이 올바르게 렌더링된다', () => {
    render(
      <RankingList
        rankings={mockRankings}
        myRanking={mockMyRanking}
        baseTime={mockBaseTime}
      />,
    );
    expect(screen.getByText('내 순위')).toBeInTheDocument();
  });

  test('랭킹 카드들이 올바른 key로 렌더링된다', () => {
    render(
      <RankingList
        rankings={mockRankings}
        myRanking={mockMyRanking}
        baseTime={mockBaseTime}
      />,
    );

    // 각 사용자 ID가 올바르게 표시되는지 확인
    expect(screen.getByText('ID: 1')).toBeInTheDocument();
    expect(screen.getByText('ID: 2')).toBeInTheDocument();
    expect(screen.getByText('ID: 3')).toBeInTheDocument();
  });

  test('내 순위가 정확히 10위일 때 별도 섹션이 표시되지 않는다', () => {
    const myRankingAt10: MyRanking = {
      rank: 10,
      totalAssets: 1200000,
      returnRate: 12.0,
    };

    render(
      <RankingList
        rankings={mockRankings}
        myRanking={myRankingAt10}
        baseTime={mockBaseTime}
      />,
    );

    expect(screen.queryByText('내 순위')).not.toBeInTheDocument();
  });
});
