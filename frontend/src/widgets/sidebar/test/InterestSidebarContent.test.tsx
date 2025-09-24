jest.mock('@/entities/interestStock/model/hooks');
jest.mock('@/features/deleteInterestStock/api/hooks');
jest.mock('@/entities/user/model/useUserStore');
import { render, screen } from '@testing-library/react';
import InterestSidebarContent from '@/widgets/sidebar/ui/InterestSidebarContent';
import { useInterestStock } from '@/entities/interestStock/model/hooks';
import { interestStockMock } from '@/widgets/sidebar/model/mocks';
import { getCompanyName } from '@/entities/stock/model/masterFile';
import userEvent from '@testing-library/user-event';
import { useDeleteInterestStock } from '@/features/deleteInterestStock/api/hooks';
import MemoryRouterWrapped from '@/app/routes/MemoryRouterWrapped';
import useUserStore from '@/entities/user/model/useUserStore';

const mockUseUserStore = useUserStore as unknown as jest.Mock;
mockUseUserStore.mockReturnValue({
  nickname: '',
  userId: 1,
});
const onClick = jest.fn();

describe('InterestSidebarContent', () => {
  beforeEach(() => {
    (useInterestStock as jest.Mock).mockReturnValue({
      data: interestStockMock,
    });
    (useDeleteInterestStock as jest.Mock).mockReturnValue({
      mutate: onClick,
    });
  });

  const renderComponent = () => {
    render(<MemoryRouterWrapped component={<InterestSidebarContent />} />);
  };

  test('InterestSidebarContent 컴포넌트가 렌더링 된다.', () => {
    renderComponent();
    expect(screen.getByLabelText('관심 주식')).toBeInTheDocument();
  });

  test('InterestSidebarContent 컴포넌트에 관심 종목이 렌더링 된다.', () => {
    renderComponent();
    for (const stock of interestStockMock.Out) {
      expect(
        screen.getByLabelText(getCompanyName(stock.stockCode)),
      ).toBeInTheDocument();
    }
  });

  test('InterestSidebarContent 컴포넌트에 관심 종목 제거 버튼이 렌더링 된다.', () => {
    renderComponent();
    for (const stock of interestStockMock.Out) {
      expect(
        screen.getByLabelText(`${getCompanyName(stock.stockCode)} 관심 취소`),
      ).toBeInTheDocument();
    }
  });

  test('RecentSidebarContent 컴포넌트에 최근 본 주식 제거 버튼이 클릭되면 Onclick 함수가 호출된다.', async () => {
    renderComponent();
    for (const stock of interestStockMock.Out) {
      const button = screen.getByLabelText(
        `${getCompanyName(stock.stockCode)} 관심 취소`,
      );
      await userEvent.click(button);
      expect(onClick).toHaveBeenCalledWith(stock.stockCode);
    }
  });
});
