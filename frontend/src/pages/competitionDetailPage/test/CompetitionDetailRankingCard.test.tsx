import { render, screen } from '@testing-library/react';
import CompetitionDetailRankingCard from '../ui/CompetitionDetailRankingCard';
import { CompetitionDetailUser } from '@/entities/competition/model/response';

const mockUser: CompetitionDetailUser = {
  rank: 1,
  userId: 1,
  nickname: '투자왕',
  totalAssets: 2000000,
  returnRate: 25.5,
};

describe('CompetitionDetailRankingCard', () => {
  test('랭킹 카드가 올바르게 렌더링된다', () => {
    render(<CompetitionDetailRankingCard user={mockUser} />);

    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('투자왕')).toBeInTheDocument();
    expect(screen.getByText('ID: 1')).toBeInTheDocument();
    expect(screen.getByText('₩2,000,000')).toBeInTheDocument();
    expect(screen.getByText('+25.50%')).toBeInTheDocument();
  });

  test('현재 사용자일 때 특별한 스타일이 적용된다', () => {
    render(
      <CompetitionDetailRankingCard user={mockUser} isCurrentUser={true} />,
    );

    expect(screen.getByText('내 순위입니다')).toBeInTheDocument();
  });

  test('수익률이 음수일 때 올바르게 표시된다', () => {
    const userWithNegativeReturn = {
      ...mockUser,
      returnRate: -5.2,
    };

    render(<CompetitionDetailRankingCard user={userWithNegativeReturn} />);

    expect(screen.getByText('-5.20%')).toBeInTheDocument();
  });

  test('수익률이 0일 때 올바르게 표시된다', () => {
    const userWithZeroReturn = {
      ...mockUser,
      returnRate: 0,
    };

    render(<CompetitionDetailRankingCard user={userWithZeroReturn} />);

    expect(screen.getByText('+0.00%')).toBeInTheDocument();
  });

  test('userId가 0일 때 ID가 표시되지 않는다', () => {
    const userWithoutId = {
      ...mockUser,
      userId: 0,
    };

    render(<CompetitionDetailRankingCard user={userWithoutId} />);

    expect(screen.queryByText('ID: 0')).not.toBeInTheDocument();
  });
});
