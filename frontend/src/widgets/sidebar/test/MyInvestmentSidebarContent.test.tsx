jest.mock('@/entities/asset/model/hooks');
jest.mock('@/entities/user/model/useUserStore');
import { render, screen } from '@testing-library/react';
import MyInvestmentSidebarContent from '@/widgets/sidebar/ui/MyInvestmentSidebarContent';
import { useCashBalance, useHoldings } from '@/entities/asset/model/hooks';
import { getCompanyName } from '@/entities/stock/model/masterFile';
import {
  CashBalanceResponse,
  HoldingsResponse,
} from '@/entities/asset/model/types';
import MemoryRouterWrapped from '@/app/routes/MemoryRouterWrapped';
import useUserStore from '@/entities/user/model/useUserStore';

const mockUseUserStore = useUserStore as unknown as jest.Mock;
mockUseUserStore.mockReturnValue({
  nickname: '',
  userId: 1,
});

const holdingItemMock: HoldingsResponse = {
  Out: [
    {
      stockCode: '005930',
      price: 75000,
      avgPrice: 70000,
      qty: 10,
    },
    {
      stockCode: '000660',
      price: 85000,
      avgPrice: 80000,
      qty: 5,
    },
    {
      stockCode: '035420',
      price: 280000,
      avgPrice: 260000,
      qty: 2,
    },
  ],
};

const cashBalanceMock: CashBalanceResponse = {
  cashBalance: 1000000,
};

describe('MyInvestmentSidebarContent', () => {
  beforeEach(() => {
    (useHoldings as jest.Mock).mockReturnValue({
      data: holdingItemMock,
    });
    (useCashBalance as jest.Mock).mockReturnValue({
      data: cashBalanceMock,
    });
    mockUseUserStore.mockReturnValue({
      nickname: 'John',
      userId: 1,
    });
  });

  const renderComponent = () => {
    render(<MemoryRouterWrapped component={<MyInvestmentSidebarContent />} />);
  };

  test('MyInvestmentSidebarContent 컴포넌트가 렌더링 된다.', () => {
    renderComponent();
    expect(screen.getByLabelText('내 투자')).toBeInTheDocument();
  });

  test('MyInvestmentSidebarContent 컴포넌트에 내 투자 종목이 렌더링 된다.', () => {
    renderComponent();
    for (const stock of holdingItemMock.Out) {
      expect(
        screen.getByLabelText(getCompanyName(stock.stockCode)),
      ).toBeInTheDocument();
    }
  });
});
