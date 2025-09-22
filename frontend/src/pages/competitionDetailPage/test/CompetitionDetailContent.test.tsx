import { render, screen } from '@testing-library/react';
import CompetitionDetailContent from '../ui/CompetitionDetailContent';
import { CompetitionDetailResponse } from '@/entities/competition/model/response';

const mockCompetition: CompetitionDetailResponse = {
  competitionId: 12345,
  startTime: 1649515654379,
  endTime: 1649519654379,
  name: '천하제일 모투대회',
  description: '제 1회 대회',
  Out: [
    {
      rank: 1,
      userId: 1,
      nickname: '투자왕',
      totalAssets: 2000000,
      returnRate: 25.5,
    },
  ],
  my: {
    rank: 5,
    totalAssets: 1300000,
    returnRate: 10.2,
  },
  baseTime: 1649519654379,
};

describe('CompetitionDetailContent', () => {
  test('대회 상세 정보가 올바르게 렌더링된다', () => {
    render(<CompetitionDetailContent competition={mockCompetition} />);

    expect(screen.getByLabelText('대회 상세 페이지')).toBeInTheDocument();
    expect(screen.getByText('천하제일 모투대회')).toBeInTheDocument();
    expect(screen.getByText('대회 결과')).toBeInTheDocument();
  });
});
