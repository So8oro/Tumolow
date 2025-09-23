jest.mock('@/features/realtimechart/api/realtimechart');
import { act, render, screen, waitFor } from '@testing-library/react';
import RealtimeSidebarContent from '@/widgets/sidebar/ui/RealtimeSidebarContent';
import { QueryProvider } from '@/app/providers/QueryProvider';
import MemoryRouterWrapped from '@/app/routes/MemoryRouterWrapped';
import { RealtimeChartResponseMock } from '@/widgets/sidebar/model/mocks';
import { getCompanyName } from '@/entities/stock/model/masterFile';
import useRealtimeCategoryStore, {
  RealtimeCategoryLabel,
} from '@/widgets/sidebar/model/useRealtimeCategoryStore';
import { useRealtimeChart } from '@/features/realtimechart/api/realtimechart';
import { sortStocks } from '@/widgets/sidebar/model';
describe('RealtimeSidebarContent', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useRealtimeCategoryStore.getState().changeRealtimeCategoryState('거래대금');
  });

  test('InterestSidebarContent 컴포넌트가 렌더링 된다.', async () => {
    (useRealtimeChart as jest.Mock).mockReturnValue({
      data: {
        baseTime: Date.now(),
        criteria: {
          ranking: 'amount',
          stockCode_count: 100,
        },
        count: 100,
        Out: sortStocks(
          RealtimeChartResponseMock.Out,
          useRealtimeCategoryStore.getState()
            .realtimeCategoryState as RealtimeCategoryLabel,
        ),
      },
    });
    render(<MemoryRouterWrapped component={<RealtimeSidebarContent />} />);
    await waitFor(() => {
      expect(screen.getByLabelText('실시간 주식')).toBeInTheDocument();
    });
  });

  describe.each(Object.values(RealtimeCategoryLabel))(
    '$realtimeCategoryState',
    item => {
      beforeEach(() => {
        act(() => {
          useRealtimeCategoryStore.getState().changeRealtimeCategoryState(item);
          (useRealtimeChart as jest.Mock).mockReturnValue({
            data: {
              baseTime: Date.now(),
              criteria: {
                ranking: item,
                stockCode_count: 100,
              },
              count: 100,
              Out: sortStocks(RealtimeChartResponseMock.Out, item),
            },
          });
        });
        render(<MemoryRouterWrapped component={<RealtimeSidebarContent />} />);
      });

      test(`사이드바 상태가 "${item}" 일 때 RealtimeSidebarContent 컴포넌트가 렌더링 된다.`, async () => {
        await waitFor(() => {
          expect(
            screen.getByLabelText(`실시간 ${item}순 주식 리스트`),
          ).toBeInTheDocument();
        });
      });

      test(`사이드바 상태가 "${item}" 일 때 RealtimeSidebarContent 컴포넌트에 "${item}"에 따라 정렬된 실시간 주식 종목이 10개가 렌더링 된다.`, async () => {
        for (const stock of sortStocks(
          RealtimeChartResponseMock.Out,
          item,
        ).slice(0, 10)) {
          expect(
            screen.getByLabelText(getCompanyName(stock.stockCode)),
          ).toBeInTheDocument();
        }
      });
    },
  );
});
