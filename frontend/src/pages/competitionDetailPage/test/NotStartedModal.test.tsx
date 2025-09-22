import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import NotStartedModal from '../ui/NotStartedModal';
import { Competition } from '@/entities/competition/model/response';

const mockCompetition: Competition = {
  competitionId: 12347,
  startTime: Date.now() + 86400000,
  name: '신규 투자자 환영 대회',
  description: '신규 투자자를 위한 특별 대회',
};

const renderWithRouter = (ui: React.ReactElement) => {
  return render(<MemoryRouter>{ui}</MemoryRouter>);
};

describe('NotStartedModal', () => {
  test('모달이 올바르게 렌더링된다', () => {
    renderWithRouter(
      <NotStartedModal competition={mockCompetition} onClose={() => {}} />,
    );

    expect(screen.getByText('신규 투자자 환영 대회')).toBeInTheDocument();
    expect(screen.getByText('아직 시작하지 않은 대회')).toBeInTheDocument();
    expect(
      screen.getByText('신규 투자자를 위한 특별 대회'),
    ).toBeInTheDocument();
  });

  test('대회 시작 예정일시가 표시된다', () => {
    renderWithRouter(
      <NotStartedModal competition={mockCompetition} onClose={() => {}} />,
    );

    expect(screen.getByText('대회 시작 예정일시')).toBeInTheDocument();
  });

  test('설명이 없을 때도 올바르게 렌더링된다', () => {
    const competitionWithoutDescription = {
      ...mockCompetition,
      description: '',
    };

    renderWithRouter(
      <NotStartedModal
        competition={competitionWithoutDescription as Competition}
        onClose={() => {}}
      />,
    );

    expect(screen.getByText('신규 투자자 환영 대회')).toBeInTheDocument();
    expect(
      screen.queryByText('신규 투자자를 위한 특별 대회'),
    ).not.toBeInTheDocument();
  });
});
