import { render, screen } from '@testing-library/react';
import CompetitionDetailHeader from '../ui/CompetitionDetailHeader';
import { CompetitionDetailResponse } from '@/entities/competition/model/response';

const mockCompetition: CompetitionDetailResponse = {
  competitionId: 12345,
  startTime: 1649515654379,
  endTime: 1649519654379,
  name: '천하제일 모투대회',
  description: '제 1회 대회',
};

describe('CompetitionDetailHeader', () => {
  test('대회 헤더가 올바르게 렌더링된다', () => {
    render(<CompetitionDetailHeader competition={mockCompetition} />);

    expect(screen.getByText('천하제일 모투대회')).toBeInTheDocument();
    expect(screen.getByText('완료된 대회')).toBeInTheDocument();
    expect(screen.getByText('제 1회 대회')).toBeInTheDocument();
  });

  test('시작일시와 종료일시가 올바르게 표시된다', () => {
    render(<CompetitionDetailHeader competition={mockCompetition} />);

    expect(screen.getByText('시작일시')).toBeInTheDocument();
    expect(screen.getByText('종료일시')).toBeInTheDocument();
  });

  test('설명이 없을 때도 올바르게 렌더링된다', () => {
    const competitionWithoutDescription = {
      ...mockCompetition,
      description: undefined,
    };

    render(
      <CompetitionDetailHeader competition={competitionWithoutDescription} />,
    );

    expect(screen.getByText('천하제일 모투대회')).toBeInTheDocument();
    expect(screen.getByText('완료된 대회')).toBeInTheDocument();
  });
});
