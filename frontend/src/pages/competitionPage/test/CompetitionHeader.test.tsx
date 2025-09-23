import { render, screen } from '@testing-library/react';
import CompetitionHeader from '@/pages/competitionPage/ui/CompetitionHeader';

describe('CompetitionHeader', () => {
  test('CompetitionHeader 컴포넌트가 렌더링된다.', () => {
    render(<CompetitionHeader />);

    expect(screen.getByText('투모로우 대회')).toBeInTheDocument();
    expect(
      screen.getByText('다양한 모의투자 대회에 참여해보세요'),
    ).toBeInTheDocument();
  });

  test('상태 가이드가 표시된다.', () => {
    render(<CompetitionHeader />);

    expect(screen.getByText('진행 중')).toBeInTheDocument();
    expect(screen.getByText('시작 전')).toBeInTheDocument();
    expect(screen.getByText('종료')).toBeInTheDocument();
  });
});
