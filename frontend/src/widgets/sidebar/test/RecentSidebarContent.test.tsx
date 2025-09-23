jest.mock('@/entities/recentStock/model/hooks');
jest.mock('@/features/removeRecentStock/hooks');
import { render, screen } from '@testing-library/react';
import RecentSidebarContent from '@/widgets/sidebar/ui/RecentSidebarContent';
import { QueryProvider } from '@/app/providers/QueryProvider';
import { useRecentStock } from '@/entities/recentStock/model/hooks';
import { recentStockMock } from '@/entities/recentStock/model/constants';
import { getCompanyName } from '@/entities/stock/model/masterFile';
import userEvent from '@testing-library/user-event';
import { useRemoveRecentStock } from '@/features/removeRecentStock/hooks';
import MemoryRouterWrapped from '@/app/routes/MemoryRouterWrapped';
const onClick = jest.fn();
describe('RecentSidebarContent', () => {
  beforeEach(() => {
    (useRecentStock as jest.Mock).mockReturnValue({
      data: recentStockMock,
    });

    (useRemoveRecentStock as jest.Mock).mockReturnValue({
      mutate: onClick,
    });
  });

  const renderComponent = () => {
    render(<MemoryRouterWrapped component={<RecentSidebarContent />} />);
  };

  test('RecentSidebarContent 컴포넌트가 렌더링 된다.', () => {
    renderComponent();
    expect(screen.getByLabelText('최근 본 주식')).toBeInTheDocument();
  });

  test('RecentSidebarContent 컴포넌트에 최근 본 주식이 렌더링 된다.', () => {
    renderComponent();
    for (const stock of recentStockMock.Out) {
      expect(
        screen.getByLabelText(getCompanyName(stock.stockCode)),
      ).toBeInTheDocument();
    }
  });
  test('RecentSidebarContent 컴포넌트에 최근 본 주식 제거 버튼이 렌더링 된다.', () => {
    renderComponent();
    for (const stock of recentStockMock.Out) {
      expect(
        screen.getByLabelText(
          `최근 본 주식 제거 ${getCompanyName(stock.stockCode)}`,
        ),
      ).toBeInTheDocument();
    }
  });
  test('RecentSidebarContent 컴포넌트에 최근 본 주식 제거 버튼이 클릭되면 Onclick 함수가 호출된다.', async () => {
    renderComponent();
    for (const stock of recentStockMock.Out) {
      const button = screen.getByLabelText(
        `최근 본 주식 제거 ${getCompanyName(stock.stockCode)}`,
      );
      await userEvent.click(button);
      expect(onClick).toHaveBeenCalledWith(stock.stockCode);
    }
  });
});
