import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import CompetitionDetailPage from '../page/index';

// Mock the hooks
jest.mock('@/entities/competition/model/hooks', () => ({
  useCompetitionDetail: jest.fn(),
  getCompetitionStatus: jest.fn(),
}));

const mockUseCompetitionDetail =
  require('@/entities/competition/model/hooks').useCompetitionDetail;
const mockGetCompetitionStatus =
  require('@/entities/competition/model/hooks').getCompetitionStatus;

const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

const renderWithProviders = (
  ui: React.ReactElement,
  initialEntries = ['/competition/12345'],
) => {
  const queryClient = createTestQueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
    </QueryClientProvider>,
  );
};

describe('CompetitionDetailPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('로딩 중일 때 스켈레톤이 표시된다', () => {
    mockUseCompetitionDetail.mockReturnValue({
      data: null,
      isLoading: true,
      error: null,
    });

    renderWithProviders(<CompetitionDetailPage />);
    expect(screen.getByLabelText('대회 상세 페이지')).toBeInTheDocument();
  });

  test('에러가 발생했을 때 에러 메시지가 표시된다', () => {
    mockUseCompetitionDetail.mockReturnValue({
      data: null,
      isLoading: false,
      error: new Error('대회를 찾을 수 없습니다'),
    });

    renderWithProviders(<CompetitionDetailPage />);
    expect(screen.getByText('대회를 찾을 수 없습니다')).toBeInTheDocument();
    expect(screen.getByText('대회 목록으로 돌아가기')).toBeInTheDocument();
  });

  test('아직 시작하지 않은 대회일 때 모달이 표시된다', () => {
    const mockCompetition = {
      competitionId: 12347,
      startTime: Date.now() + 86400000,
      name: '신규 투자자 환영 대회',
      description: '신규 투자자를 위한 특별 대회',
    };

    mockUseCompetitionDetail.mockReturnValue({
      data: mockCompetition,
      isLoading: false,
      error: null,
    });
    mockGetCompetitionStatus.mockReturnValue('not_started');

    renderWithProviders(<CompetitionDetailPage />);
    expect(screen.getByText('신규 투자자 환영 대회')).toBeInTheDocument();
    expect(screen.getByText('아직 시작하지 않은 대회')).toBeInTheDocument();
  });

  test('진행중인 대회일 때 랭킹 페이지로 리다이렉트된다', () => {
    const mockCompetition = {
      competitionId: 12346,
      startTime: 1649529654379,
      name: '모투대잔치',
      description: '제 2회 대회',
    };

    mockUseCompetitionDetail.mockReturnValue({
      data: mockCompetition,
      isLoading: false,
      error: null,
    });
    mockGetCompetitionStatus.mockReturnValue('in_progress');

    const { container } = renderWithProviders(<CompetitionDetailPage />);
    // 리다이렉트되므로 아무것도 렌더링되지 않음
    expect(container.firstChild).toBeNull();
  });

  test('완료된 대회일 때 상세 정보가 표시된다', () => {
    const mockCompetition = {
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

    mockUseCompetitionDetail.mockReturnValue({
      data: mockCompetition,
      isLoading: false,
      error: null,
    });
    mockGetCompetitionStatus.mockReturnValue('completed');

    renderWithProviders(<CompetitionDetailPage />);
    expect(screen.getByText('천하제일 모투대회')).toBeInTheDocument();
    expect(screen.getByText('완료된 대회')).toBeInTheDocument();
    expect(screen.getByText('대회 결과')).toBeInTheDocument();
  });
});
