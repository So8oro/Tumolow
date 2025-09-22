jest.mock('@/entities/interestStock/model/hooks');
import { render, screen } from '@testing-library/react';
import MyInvestmentSidebarContent from '@/widgets/sidebar/ui/MyInvestmentSidebarContent';
import { QueryProvider } from '@/app/providers/QueryProvider';
import { useInterestStock } from '@/entities/interestStock/model/hooks';
import { myInvestmentStockMock } from '@/widgets/sidebar/model/mocks';
import { getCompanyName } from '@/entities/stock/model/masterFile';

describe('MyInvestmentSidebarContent', () => {
  beforeEach(() => {
    (useInterestStock as jest.Mock).mockReturnValue({
      data: {
        Out: myInvestmentStockMock,
      },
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
    for (const stock of myInvestmentStockMock) {
      expect(
        screen.getByLabelText(getCompanyName(stock.stockCode)),
      ).toBeInTheDocument();
    }
  });
});
