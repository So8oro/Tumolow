jest.mock('@/entities/interestStock/model/hooks');
jest.mock('@/entities/recentStock/model/hooks');
jest.mock('@/features/removeRecentStock/hooks');
jest.mock('@/features/realtimechart/api/realtimechart');
jest.mock('@/entities/user/model/useUserStore');
import { act, render, screen, waitFor } from '@testing-library/react';
import SidebarContent from '@/widgets/sidebar/ui/SidebarContent';
import useSidebarStore from '@/widgets/sidebar/model/useSidebarStore';
import MemoryRouterWrapped from '@/app/routes/MemoryRouterWrapped';
import { useInterestStock } from '@/entities/interestStock/model/hooks';
import { interestStockMock as mockInterestStock } from '@/widgets/sidebar/model/mocks';
import { SidebarContentLabel } from '@/widgets/sidebar/model/useSidebarStore';
import { useRemoveRecentStock } from '@/features/removeRecentStock/hooks';
import { useRecentStock } from '@/entities/recentStock/model/hooks';
import { recentStockMock } from '@/entities/recentStock/model/constants';
import { useRealtimeChart } from '@/features/realtimechart/api/realtimechart';
import { RealtimeChartResponseMock } from '@/widgets/sidebar/model/mocks';
import useUserStore from '@/entities/user/model/useUserStore';

const mockUseUserStore = useUserStore as unknown as jest.Mock;
mockUseUserStore.mockReturnValue({
  nickname: '',
  userId: 1,
});
const onClick = jest.fn();

describe('SidebarContent', () => {
  beforeEach(() => {
    (useInterestStock as jest.Mock).mockReturnValue({
      data: mockInterestStock,
    });
    (useRecentStock as jest.Mock).mockReturnValue({
      data: recentStockMock,
    });
    (useRemoveRecentStock as jest.Mock).mockReturnValue({
      mutate: onClick,
    });
    (useRealtimeChart as jest.Mock).mockReturnValue({
      data: {
        baseTime: Date.now(),
        criteria: {
          ranking: 'amount',
          stockCode_count: 100,
        },
        count: 100,
        Out: RealtimeChartResponseMock.Out,
      },
    });
    mockUseUserStore.mockReturnValue({
      nickname: 'John',
      userId: 1,
    });
  });

  test('SidebarContent 컴포넌트가 렌더링 된다.', () => {
    render(<MemoryRouterWrapped component={<SidebarContent />} />);
    expect(screen.getByLabelText('사이드바 콘텐츠')).toBeInTheDocument();
  });

  for (const item of Object.values(SidebarContentLabel)) {
    test(`사이드바 상태가 "${item}" 일 때 ${item} 컴포넌트가 렌더링 된다.`, async () => {
      render(<MemoryRouterWrapped component={<SidebarContent />} />);

      act(() => {
        useSidebarStore.getState().changeSidebarState(item);
      });

      await waitFor(() => {
        expect(screen.getByRole('region', { name: item })).toBeInTheDocument();
      });
    });
  }
});
