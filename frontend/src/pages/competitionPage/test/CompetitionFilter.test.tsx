import { render, screen } from '@testing-library/react';
import CompetitionFilter from '@/pages/competitionPage/ui/CompetitionFilter';
import userEvent from '@testing-library/user-event';

const mockOnFilterChange = jest.fn();

describe('CompetitionFilter', () => {
  beforeEach(() => {
    mockOnFilterChange.mockClear();
  });

  test('CompetitionFilter 컴포넌트가 렌더링된다.', () => {
    render(<CompetitionFilter onFilterChange={mockOnFilterChange} />);

    expect(screen.getByText('전체')).toBeInTheDocument();
    expect(screen.getByText('진행 중')).toBeInTheDocument();
    expect(screen.getByText('시작 전')).toBeInTheDocument();
    expect(screen.getByText('종료')).toBeInTheDocument();
  });

  test('기본적으로 전체 필터가 선택되어 있다.', () => {
    render(<CompetitionFilter onFilterChange={mockOnFilterChange} />);

    const allFilter = screen.getByText('전체');
    expect(allFilter).toHaveClass('bg-indigo-500', 'text-white');
  });

  test('필터 버튼 클릭 시 onFilterChange 함수가 호출된다.', async () => {
    render(<CompetitionFilter onFilterChange={mockOnFilterChange} />);

    const ongoingFilter = screen.getByText('진행 중');
    await userEvent.click(ongoingFilter);

    expect(mockOnFilterChange).toHaveBeenCalledWith('ongoing');
  });

  test('시작 전 필터 버튼 클릭 시 onFilterChange 함수가 호출된다.', async () => {
    render(<CompetitionFilter onFilterChange={mockOnFilterChange} />);

    const upcomingFilter = screen.getByText('시작 전');
    await userEvent.click(upcomingFilter);

    expect(mockOnFilterChange).toHaveBeenCalledWith('upcoming');
  });

  test('모든 필터 버튼이 렌더링된다.', () => {
    render(<CompetitionFilter onFilterChange={mockOnFilterChange} />);

    const filterButtons = screen.getAllByRole('button');
    expect(filterButtons).toHaveLength(4);
  });
});
