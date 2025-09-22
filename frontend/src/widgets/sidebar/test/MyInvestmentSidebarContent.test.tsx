jest.mock('@/entities/asset/model/hooks');
import { render, screen } from '@testing-library/react';
import MyInvestmentSidebarContent from '@/widgets/sidebar/ui/MyInvestmentSidebarContent';
import { QueryProvider } from '@/app/providers/QueryProvider';
import { useHoldings } from '@/entities/asset/model/hooks';
import { getCompanyName } from '@/entities/stock/model/masterFile';
import { HoldingsResponse } from '@/entities/asset/model/types';

const holdingItemMock: HoldingsResponse = {
  Out: [
    {
      stockCode: '005930',
      price: 75000,
      avgPrice: 70000,
      qty: 10,
      changePercent: 7.14,
    },
    {
      stockCode: '000660',
      price: 85000,
      avgPrice: 80000,
      qty: 5,
      changePercent: 6.25,
    },
    {
      stockCode: '035420',
      price: 280000,
      avgPrice: 260000,
      qty: 2,
      changePercent: 7.69,
    },
  ],
};

describe('MyInvestmentSidebarContent', () => {
  beforeEach(() => {
    (useHoldings as jest.Mock).mockReturnValue({
      data: holdingItemMock,
    });
    render(
      <QueryProvider>
        <MyInvestmentSidebarContent />
      </QueryProvider>,
    );
  });

  test('InterestSidebarContent 컴포넌트가 렌더링 된다.', () => {
    expect(screen.getByLabelText('내 투자')).toBeInTheDocument();
  });
  test('InterestSidebarContent 컴포넌트에 내 투자 종목이 렌더링 된다.', () => {
    for (const stock of holdingItemMock.Out) {
      expect(
        screen.getByLabelText(getCompanyName(stock.stockCode)),
      ).toBeInTheDocument();
    }
  });
});
