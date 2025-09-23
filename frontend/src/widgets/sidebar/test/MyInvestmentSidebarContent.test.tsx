jest.mock('@/entities/asset/model/hooks');
import { render, screen } from '@testing-library/react';
import MyInvestmentSidebarContent from '@/widgets/sidebar/ui/MyInvestmentSidebarContent';
import { useHoldings } from '@/entities/asset/model/hooks';
import { getCompanyName } from '@/entities/stock/model/masterFile';
import { HoldingsResponse } from '@/entities/asset/model/types';
import MemoryRouterWrapped from '@/app/routes/MemoryRouterWrapped';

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

  test('403 에러가 발생하면 로그인 안내 메시지가 표시된다.', () => {
    (useHoldings as jest.Mock).mockReturnValue({
      data: null,
      error: { response: { status: 403 } },
    });

    renderComponent();

    expect(screen.getByText('로그인이 필요합니다')).toBeInTheDocument();
    expect(
      screen.getByText('내 투자 정보를 확인하려면 로그인해주세요.'),
    ).toBeInTheDocument();
    expect(screen.getByText('로그인하기')).toBeInTheDocument();
  });
});
