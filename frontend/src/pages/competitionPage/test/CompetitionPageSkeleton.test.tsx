import { render, screen } from '@testing-library/react';
import CompetitionPageSkeleton from '@/pages/competitionPage/ui/CompetitionPageSkeleton';

describe('CompetitionPageSkeleton', () => {
  test('CompetitionPageSkeleton 컴포넌트가 렌더링된다.', () => {
    render(<CompetitionPageSkeleton />);

    expect(screen.getByLabelText('대회 페이지')).toBeInTheDocument();
  });

  test('CompetitionHeaderSkeleton이 렌더링된다.', () => {
    render(<CompetitionPageSkeleton />);

    expect(screen.getByLabelText('대회 헤더')).toBeInTheDocument();
  });

  test('CompetitionFilterSkeleton이 렌더링된다.', () => {
    render(<CompetitionPageSkeleton />);

    expect(screen.getByLabelText('대회 필터')).toBeInTheDocument();
  });

  test('CompetitionListSkeleton이 렌더링된다.', () => {
    render(<CompetitionPageSkeleton />);

    expect(screen.getByLabelText('대회 목록')).toBeInTheDocument();
  });
});
