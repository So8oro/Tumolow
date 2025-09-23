jest.mock('@/entities/competition/model/hooks');
import { render, screen } from '@testing-library/react';
import CompetitionPage from '@/pages/competitionPage/page/index';
import { useCompetition } from '@/entities/competition/model/hooks';
import { mockCompetitions } from '@/entities/competition/model/constants';
import MemoryRouterWrapped from '@/app/routes/MemoryRouterWrapped';

const mockCompetitionData = {
  Out: mockCompetitions,
};

describe('CompetitionPage', () => {
  beforeEach(() => {
    (useCompetition as jest.Mock).mockReturnValue({
      data: mockCompetitionData,
    });

    render(<MemoryRouterWrapped component={<CompetitionPage />} />);
  });

  test('CompetitionPage의 메인 래퍼가 aria-label과 함께 렌더링된다.', () => {
    expect(screen.getByLabelText('대회 페이지')).toBeInTheDocument();
  });

  test('CompetitionHeader가 aria-label과 함께 렌더링된다.', () => {
    expect(screen.getByLabelText('대회 헤더')).toBeInTheDocument();
  });

  test('CompetitionFilter가 aria-label과 함께 렌더링된다.', () => {
    expect(screen.getByLabelText('대회 필터')).toBeInTheDocument();
  });

  test('CompetitionList가 aria-label과 함께 렌더링된다.', () => {
    expect(screen.getByLabelText('대회 목록')).toBeInTheDocument();
  });
});
