import { render, screen } from '@testing-library/react';
import SidebarStock from '@/widgets/sidebar/ui/SidebarStock';
import { MemoryRouter } from 'react-router-dom';

// getLogo 함수 모킹
jest.mock('@/shared/lib/logoLoader', () => ({
  getLogo: jest.fn((stockCode: string) => `/mock/${stockCode}.png`),
}));

const mockStockData = {
  stockCode: '123',
  stockName: 'test',
  stockPrice: 1000,
  stockChange: 100,
  stockChangeRate: '10',
  isDown: true,
};

describe('SidebarStock', () => {
  const renderComponent = () => {
    render(
      <MemoryRouter>
        <SidebarStock sidebarStockData={mockStockData} />
      </MemoryRouter>,
    );
  };

  test('InterestStock 컴포넌트가 렌더링 된다.', () => {
    renderComponent();
    expect(screen.getByLabelText(mockStockData.stockName)).toBeInTheDocument();
    expect(
      screen.getByLabelText(`${mockStockData.stockName} 가격`),
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText(`${mockStockData.stockName} 변동`),
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText(`${mockStockData.stockName} 변동률`),
    ).toBeInTheDocument();
  });
});
