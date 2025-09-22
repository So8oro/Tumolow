import { render, screen } from '@testing-library/react';
import CompetitionList from '@/pages/competitionPage/ui/CompetitionList';
import { Competition } from '@/entities/competition/model/response';
import userEvent from '@testing-library/user-event';

const mockCompetitions: Competition[] = [
  {
    competitionId: 12345,
    startTime: 1649515654379,
    endTime: 1649519654379,
    name: '천하제일 모투대회',
    description: '제 1회 대회',
  },
  {
    competitionId: 12346,
    startTime: 1649529654379,
    name: '모투대잔치',
    description: '제 2회 대회',
  },
];

const mockOnCompetitionClick = jest.fn();

describe('CompetitionList', () => {
  beforeEach(() => {
    mockOnCompetitionClick.mockClear();
  });

  test('CompetitionList 컴포넌트가 렌더링된다.', () => {
    render(
      <CompetitionList
        competitions={mockCompetitions}
        onCompetitionClick={mockOnCompetitionClick}
      />,
    );

    expect(screen.getByText('천하제일 모투대회')).toBeInTheDocument();
    expect(screen.getByText('모투대잔치')).toBeInTheDocument();
  });

  test('대회 목록이 올바르게 렌더링된다.', () => {
    render(
      <CompetitionList
        competitions={mockCompetitions}
        onCompetitionClick={mockOnCompetitionClick}
      />,
    );

    for (const competition of mockCompetitions) {
      expect(screen.getByText(competition.name)).toBeInTheDocument();
      expect(screen.getByText(competition.description)).toBeInTheDocument();
    }
  });

  test('대회 카드 클릭 시 onCompetitionClick 함수가 호출된다.', async () => {
    render(
      <CompetitionList
        competitions={mockCompetitions}
        onCompetitionClick={mockOnCompetitionClick}
      />,
    );

    const firstCard = screen.getByText('천하제일 모투대회').closest('div');
    await userEvent.click(firstCard!);

    expect(mockOnCompetitionClick).toHaveBeenCalledWith(mockCompetitions[0]);
  });

  test('빈 대회 목록일 때 빈 상태 메시지가 표시된다.', () => {
    render(
      <CompetitionList
        competitions={[]}
        onCompetitionClick={mockOnCompetitionClick}
      />,
    );

    expect(screen.getByText('진행 중인 대회가 없습니다')).toBeInTheDocument();
    expect(
      screen.getByText('새로운 대회가 시작되면 알려드릴게요!'),
    ).toBeInTheDocument();
  });

  test('빈 대회 목록일 때 빈 상태 메시지가 표시된다.', () => {
    render(
      <CompetitionList
        competitions={[]}
        onCompetitionClick={mockOnCompetitionClick}
      />,
    );

    expect(screen.getByText('진행 중인 대회가 없습니다')).toBeInTheDocument();
    expect(
      screen.getByText('새로운 대회가 시작되면 알려드릴게요!'),
    ).toBeInTheDocument();
  });
});
