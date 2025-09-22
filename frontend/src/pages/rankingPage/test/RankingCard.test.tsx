import { render, screen } from '@testing-library/react';
import RankingCard from '@/pages/rankingPage/ui/RankingCard';
import { RankingUser } from '@/entities/ranking/model/response';

const mockUser: RankingUser = {
  rank: 1,
  userId: 12345,
  nickname: '테스트유저',
  totalAssets: 1000000,
  returnRate: 15.5,
};

const mockUserWithLoss: RankingUser = {
  rank: 5,
  userId: 67890,
  nickname: '손실유저',
  totalAssets: 800000,
  returnRate: -5.2,
};

describe('RankingCard', () => {
  test('사용자 정보가 올바르게 렌더링된다', () => {
    render(<RankingCard user={mockUser} />);

    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('테스트유저')).toBeInTheDocument();
    expect(screen.getByText('ID: 12345')).toBeInTheDocument();
    expect(screen.getByText('₩1,000,000')).toBeInTheDocument();
    expect(screen.getByText('+15.50%')).toBeInTheDocument();
  });

  test('수익률이 양수일 때 올바르게 표시된다', () => {
    render(<RankingCard user={mockUser} />);
    expect(screen.getByText('+15.50%')).toBeInTheDocument();
  });

  test('수익률이 음수일 때 올바르게 표시된다', () => {
    render(<RankingCard user={mockUserWithLoss} />);
    expect(screen.getByText('-5.20%')).toBeInTheDocument();
  });

  test('수익률이 0일 때 올바르게 표시된다', () => {
    const userWithZeroReturn: RankingUser = {
      ...mockUser,
      returnRate: 0,
    };
    render(<RankingCard user={userWithZeroReturn} />);
    expect(screen.getByText('+0.00%')).toBeInTheDocument();
  });

  test('1위일 때 순위가 올바르게 표시된다', () => {
    render(<RankingCard user={mockUser} />);
    expect(screen.getByText('1')).toBeInTheDocument();
  });

  test('2-3위일 때 순위가 올바르게 표시된다', () => {
    const secondPlaceUser: RankingUser = {
      ...mockUser,
      rank: 2,
    };
    render(<RankingCard user={secondPlaceUser} />);
    expect(screen.getByText('2')).toBeInTheDocument();
  });

  test('4위 이상일 때 순위가 올바르게 표시된다', () => {
    render(<RankingCard user={mockUserWithLoss} />);
    expect(screen.getByText('5')).toBeInTheDocument();
  });

  test('현재 사용자일 때 "내 순위입니다" 메시지가 표시된다', () => {
    render(<RankingCard user={mockUser} isCurrentUser={true} />);
    expect(screen.getByText('내 순위입니다')).toBeInTheDocument();
  });

  test('현재 사용자가 아닐 때 "내 순위입니다" 메시지가 표시되지 않는다', () => {
    render(<RankingCard user={mockUser} isCurrentUser={false} />);

    expect(screen.queryByText('내 순위입니다')).not.toBeInTheDocument();
  });

  test('통화 형식이 올바르게 포맷팅된다', () => {
    const userWithLargeAmount: RankingUser = {
      ...mockUser,
      totalAssets: 1234567890,
    };

    render(<RankingCard user={userWithLargeAmount} />);

    expect(screen.getByText('₩1,234,567,890')).toBeInTheDocument();
  });

  test('수익률이 올바르게 포맷팅된다', () => {
    const userWithDecimalReturn: RankingUser = {
      ...mockUser,
      returnRate: 3.14159,
    };

    render(<RankingCard user={userWithDecimalReturn} />);

    expect(screen.getByText('+3.14%')).toBeInTheDocument();
  });

  test('카드가 올바르게 렌더링된다', () => {
    render(<RankingCard user={mockUser} />);
    expect(screen.getByText('테스트유저')).toBeInTheDocument();
  });
});
