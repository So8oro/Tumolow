jest.mock('@/entities/interestStock/model/hooks');
import { render, screen } from '@testing-library/react';
import InterestSidebarContent from '@/widgets/sidebar/ui/InterestSidebarContent';
import { QueryProvider } from '@/app/providers/QueryProvider';
import { useInterestStock } from '@/entities/interestStock/model/hooks';
import { interestStockMock } from '@/widgets/sidebar/model/mocks';
import { getCompanyName } from '@/entities/stock/model/masterFile';

describe('InterestSidebarContent', () => {
  beforeEach(() => {
    (useInterestStock as jest.Mock).mockReturnValue({
      data: interestStockMock,
    });
    render(
      <QueryProvider>
        <InterestSidebarContent />
      </QueryProvider>,
    );
  });

  test('InterestSidebarContent 컴포넌트가 렌더링 된다.', () => {
    expect(screen.getByLabelText('관심 주식')).toBeInTheDocument();
  });
  test('InterestSidebarContent 컴포넌트에 관심 종목이 렌더링 된다.', () => {
    for (const stock of interestStockMock.Out) {
      expect(
        screen.getByLabelText(getCompanyName(stock.stockCode)),
      ).toBeInTheDocument();
    }
  });
});
