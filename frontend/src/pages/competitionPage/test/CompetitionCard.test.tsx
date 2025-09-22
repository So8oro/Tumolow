import { render, screen } from '@testing-library/react';
import CompetitionCard from '@/pages/competitionPage/ui/CompetitionCard';
import { Competition } from '@/entities/competition/model/response';
import userEvent from '@testing-library/user-event';

const mockCompetition: Competition = {
  competitionId: 12345,
  startTime: 1649515654379,
  endTime: 1649519654379,
  name: '천하제일 모투대회',
  description: '제 1회 대회',
};

const mockOnClick = jest.fn();

describe('CompetitionCard', () => {
  beforeEach(() => {
    mockOnClick.mockClear();
  });

  test('CompetitionCard 컴포넌트가 렌더링된다.', () => {
    render(<CompetitionCard competition={mockCompetition} />);

    expect(screen.getByText('천하제일 모투대회')).toBeInTheDocument();
    expect(screen.getByText('제 1회 대회')).toBeInTheDocument();
  });

  test('대회 상태가 올바르게 표시된다.', () => {
    render(<CompetitionCard competition={mockCompetition} />);

    expect(screen.getByText('종료')).toBeInTheDocument();
  });

  test('카드 클릭 시 onClick 함수가 호출된다.', async () => {
    render(
      <CompetitionCard competition={mockCompetition} onClick={mockOnClick} />,
    );

    const card = screen.getByText('천하제일 모투대회').closest('div');
    await userEvent.click(card!);

    expect(mockOnClick).toHaveBeenCalledTimes(1);
  });

  test('종료된 대회에는 참가하기 버튼이 표시되지 않는다.', () => {
    render(<CompetitionCard competition={mockCompetition} />);

    expect(screen.queryByText('참가하기')).not.toBeInTheDocument();
  });
});
