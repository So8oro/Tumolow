import { render, screen } from '@testing-library/react';
import CompetitionCard from '@/pages/competitionPage/ui/CompetitionCard';
import { Competition } from '@/entities/competition/model/response';
import userEvent from '@testing-library/user-event';
import MemoryRouterWrapped from '@/app/routes/MemoryRouterWrapped';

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
    render(
      <MemoryRouterWrapped
        component={
          <CompetitionCard
            competition={mockCompetition}
            onClick={mockOnClick}
          />
        }
      />,
    );
  });

  test('CompetitionCard 컴포넌트가 렌더링된다.', () => {
    expect(screen.getByText('천하제일 모투대회')).toBeInTheDocument();
    expect(screen.getByText('제 1회 대회')).toBeInTheDocument();
  });

  test('대회 상태가 올바르게 표시된다.', () => {
    expect(screen.getByText('종료')).toBeInTheDocument();
  });

  test('카드 클릭 시 onClick 함수가 호출된다.', async () => {
    const card = screen.getByText('천하제일 모투대회').closest('div');
    await userEvent.click(card!);

    expect(mockOnClick).toHaveBeenCalled();
  });
});
