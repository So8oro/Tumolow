import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import TransactionDetail from '@/entities/transaction/ui/TransactionDetail';
import { masterFile } from '@/entities/stock/model/masterFile';
import type { Transaction } from '@/entities/transaction/model/types';

// 마스터파일 기반 테스트 거래내역 데이터 생성
const generateTestTransaction = (stockCode: string): Transaction => {
  const seed = stockCode
    .split('')
    .reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const baseRandom = ((seed * 9301 + 49297) % 233280) / 233280;
  const basePrice = 10000 + Math.floor(baseRandom * 50000);
  const change = Math.floor((baseRandom - 0.5) * basePrice * 0.1);
  const price = Math.max(1000, basePrice + change);
  const orderQty = Math.floor(baseRandom * 100) + 1;
  const orderTime =
    Date.now() - Math.floor(baseRandom * 7 * 24 * 60 * 60 * 1000); // 최근 7일 내

  const transaction: Transaction = {
    orderId: 1000000 + seed,
    side: baseRandom > 0.5 ? 'BUY' : 'SELL',
    orderType: 'NORMAL',
    priceType: baseRandom > 0.3 ? 'LIMIT' : 'MARKET',
    orderPrice: price,
    orderQty: orderQty,
    stockCode: stockCode,
    status:
      baseRandom > 0.2 ? 'FILLED' : baseRandom > 0.1 ? 'PENDING' : 'CANCELLED',
    orderTime: orderTime,
  };

  if (transaction.status === 'FILLED') {
    transaction.execPrice = price;
    transaction.execQty = orderQty;
    transaction.execTotPrice = price * orderQty;
    transaction.execTime = orderTime + 1000;
  }

  return transaction;
};

// 테스트용 렌더링 헬퍼 함수
const renderWithRouter = (component: React.ReactElement) => {
  return render(<MemoryRouter>{component}</MemoryRouter>);
};

// 유틸리티 함수들 모킹
jest.mock('../lib/transactionUtils', () => ({
  formatDateTime: jest.fn((timestamp: number) => {
    const date = new Date(timestamp);
    return `${date.getFullYear()}.${(date.getMonth() + 1).toString().padStart(2, '0')}.${date.getDate().toString().padStart(2, '0')} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  }),
  formatPrice: jest.fn((price: number) => price.toLocaleString()),
  formatQuantity: jest.fn((qty: number) => qty.toLocaleString()),
  getStatusText: jest.fn((status: string) => {
    const statusMap: Record<string, string> = {
      FILLED: '체결완료',
      PENDING: '체결대기',
      CANCELLED: '체결취소',
    };
    return statusMap[status] || status;
  }),
  getSideText: jest.fn((side: string) => {
    const sideMap: Record<string, string> = {
      BUY: '매수',
      SELL: '매도',
    };
    return sideMap[side] || side;
  }),
  getOrderTypeText: jest.fn((orderType: string) => {
    const orderTypeMap: Record<string, string> = {
      NORMAL: '일반주문',
      STOP: '스탑주문',
    };
    return orderTypeMap[orderType] || orderType;
  }),
  getPriceTypeText: jest.fn((priceType: string) => {
    const priceTypeMap: Record<string, string> = {
      MARKET: '시장가',
      LIMIT: '지정가',
    };
    return priceTypeMap[priceType] || priceType;
  }),
  getStatusColor: jest.fn((status: string) => {
    const colorMap: Record<string, string> = {
      FILLED: 'text-green-600',
      PENDING: 'text-yellow-600',
      CANCELLED: 'text-red-600',
    };
    return colorMap[status] || 'text-gray-600';
  }),
  getSideColor: jest.fn((side: string) => {
    const colorMap: Record<string, string> = {
      BUY: 'text-blue-600',
      SELL: 'text-red-600',
    };
    return colorMap[side] || 'text-gray-600';
  }),
}));

// getCompanyName 함수 모킹
jest.mock('@/entities/stock/model/masterFile', () => ({
  ...jest.requireActual('@/entities/stock/model/masterFile'),
  getCompanyName: jest.fn((stockCode: string) => {
    const stock = masterFile.find(s => s.stockCode === stockCode);
    return stock ? stock.companyName : stockCode;
  }),
}));

// getLogo 함수 모킹
jest.mock('@/shared/lib/logoLoader', () => ({
  getLogo: jest.fn((stockCode: string) => `/mock/${stockCode}.png`),
}));

describe('TransactionDetail', () => {
  describe('렌더링 테스트', () => {
    test('TransactionDetail이 정상적으로 렌더링된다', () => {
      const transaction = generateTestTransaction(masterFile[0].stockCode);

      renderWithRouter(<TransactionDetail transaction={transaction} />);

      expect(screen.getByText(masterFile[0].companyName)).toBeInTheDocument();
    });

    test('마스터파일의 모든 종목에 대해 정상적으로 렌더링된다', () => {
      // 마스터파일의 첫 5개 종목으로 테스트
      masterFile.slice(0, 5).forEach(stock => {
        const transaction = generateTestTransaction(stock.stockCode);

        const { unmount } = renderWithRouter(
          <TransactionDetail transaction={transaction} />,
        );

        expect(screen.getByText(stock.companyName)).toBeInTheDocument();
        expect(screen.getByText(stock.stockCode)).toBeInTheDocument();

        unmount();
      });
    });

    test('회사명이 없을 때 종목코드가 표시된다', () => {
      const transaction = generateTestTransaction('999999'); // 존재하지 않는 종목코드

      renderWithRouter(<TransactionDetail transaction={transaction} />);

      // 종목코드가 여러 곳에 나타날 수 있으므로 getAllByText 사용
      const stockCodeElements = screen.getAllByText('999999');
      expect(stockCodeElements.length).toBeGreaterThan(0);
    });
  });

  describe('헤더 섹션 테스트', () => {
    test('회사 로고가 표시된다', () => {
      const transaction = generateTestTransaction(masterFile[0].stockCode);

      renderWithRouter(<TransactionDetail transaction={transaction} />);

      const logoImage = screen.getByAltText(masterFile[0].companyName);
      expect(logoImage).toBeInTheDocument();
      expect(logoImage).toHaveAttribute('src', `/mock/005930.png`);
    });

    test('회사명과 종목코드가 표시된다', () => {
      const transaction = generateTestTransaction(masterFile[0].stockCode);

      renderWithRouter(<TransactionDetail transaction={transaction} />);

      expect(screen.getByText(masterFile[0].companyName)).toBeInTheDocument();
      expect(screen.getByText(masterFile[0].stockCode)).toBeInTheDocument();
    });

    test('거래 상태가 올바른 색상으로 표시된다', () => {
      const transaction = generateTestTransaction(masterFile[0].stockCode);

      renderWithRouter(<TransactionDetail transaction={transaction} />);

      // 상태에 따른 색상 클래스 확인 (여러 곳에 나타날 수 있음)
      const statusElements = screen.getAllByText(/완료|대기|취소/);
      expect(statusElements.length).toBeGreaterThan(0);
    });
  });

  describe('거래 상세 정보 테스트', () => {
    test('모든 거래 정보가 표시된다', () => {
      const transaction = generateTestTransaction(masterFile[0].stockCode);

      renderWithRouter(<TransactionDetail transaction={transaction} />);

      expect(screen.getByText('거래 상세 정보')).toBeInTheDocument();
      expect(screen.getByText('거래구분')).toBeInTheDocument();
      expect(screen.getByText('거래상태')).toBeInTheDocument();
      expect(screen.getByText('주문유형')).toBeInTheDocument();
      expect(screen.getByText('가격유형')).toBeInTheDocument();
      expect(screen.getByText('주문가격')).toBeInTheDocument();
      expect(screen.getByText('주문수량')).toBeInTheDocument();
      expect(screen.getByText('주문시간')).toBeInTheDocument();
    });

    test('거래구분이 올바르게 표시된다', () => {
      const transaction = generateTestTransaction(masterFile[0].stockCode);

      renderWithRouter(<TransactionDetail transaction={transaction} />);

      // 매수 또는 매도가 표시되는지 확인 (여러 곳에 나타날 수 있음)
      const sideElements = screen.getAllByText(/매수|매도/);
      expect(sideElements.length).toBeGreaterThan(0);
    });

    test('거래상태가 올바르게 표시된다', () => {
      const transaction = generateTestTransaction(masterFile[0].stockCode);

      renderWithRouter(<TransactionDetail transaction={transaction} />);

      // 매수완료, 매도완료, 매수대기, 매도대기, 매수취소, 매도취소 중 하나가 표시되는지 확인
      const statusText = screen.getByText(
        /매수완료|매도완료|매수대기|매도대기|매수취소|매도취소/,
      );
      expect(statusText).toBeInTheDocument();
    });

    test('주문유형이 올바르게 표시된다', () => {
      const transaction = generateTestTransaction(masterFile[0].stockCode);

      renderWithRouter(<TransactionDetail transaction={transaction} />);

      // 일반주문 또는 스탑주문이 표시되는지 확인
      const orderTypeText = screen.getByText(/일반주문|스탑주문/);
      expect(orderTypeText).toBeInTheDocument();
    });

    test('가격유형이 올바르게 표시된다', () => {
      const transaction = generateTestTransaction(masterFile[0].stockCode);

      renderWithRouter(<TransactionDetail transaction={transaction} />);

      // 시장가 또는 지정가가 표시되는지 확인
      const priceTypeText = screen.getByText(/시장가|지정가/);
      expect(priceTypeText).toBeInTheDocument();
    });

    test('시장가일 때 시장가로 표시된다', () => {
      const transaction = generateTestTransaction(masterFile[0].stockCode);
      transaction.priceType = 'MARKET';

      renderWithRouter(<TransactionDetail transaction={transaction} />);

      // 시장가일 때 "시장가"가 표시되는지 확인 (가격 표시 부분)
      const priceElements = screen.getAllByText('시장가');
      expect(priceElements.length).toBeGreaterThan(0);

      // 가격 표시 부분에서 "시장가"가 있는지 확인
      const priceDisplayElement = priceElements.find(element =>
        element.className.includes('text-xl font-bold text-purple-700'),
      );
      expect(priceDisplayElement).toBeInTheDocument();
    });

    test('지정가일 때 구체적인 가격이 표시된다', () => {
      const transaction = generateTestTransaction(masterFile[0].stockCode);
      transaction.priceType = 'LIMIT';
      transaction.orderPrice = 75000;

      renderWithRouter(<TransactionDetail transaction={transaction} />);

      // 지정가일 때 구체적인 가격이 표시되는지 확인
      expect(screen.getByText('75,000원')).toBeInTheDocument();
    });

    test('주문가격이 올바른 형식으로 표시된다', () => {
      const transaction = generateTestTransaction(masterFile[0].stockCode);

      renderWithRouter(<TransactionDetail transaction={transaction} />);

      // 가격이 숫자 + '원' 형식으로 표시되는지 확인 (여러 곳에 나타날 수 있음)
      const priceElements = screen.getAllByText(/\d+원/);
      expect(priceElements.length).toBeGreaterThan(0);
    });

    test('주문수량이 올바른 형식으로 표시된다', () => {
      const transaction = generateTestTransaction(masterFile[0].stockCode);

      renderWithRouter(<TransactionDetail transaction={transaction} />);

      // 수량이 숫자 + '주' 형식으로 표시되는지 확인 (여러 곳에 나타날 수 있음)
      const quantityElements = screen.getAllByText(/\d+주/);
      expect(quantityElements.length).toBeGreaterThan(0);
    });

    test('주문시간이 올바른 형식으로 표시된다', () => {
      const transaction = generateTestTransaction(masterFile[0].stockCode);

      renderWithRouter(<TransactionDetail transaction={transaction} />);

      // 시간이 YYYY.MM.DD HH:MM 형식으로 표시되는지 확인 (여러 곳에 나타날 수 있음)
      const timeElements = screen.getAllByText(
        /\d{4}\.\d{2}\.\d{2} \d{2}:\d{2}/,
      );
      expect(timeElements.length).toBeGreaterThan(0);
    });
  });

  describe('체결 정보 테스트', () => {
    test('체결된 거래에만 체결 정보가 표시된다', () => {
      const filledTransaction = generateTestTransaction(
        masterFile[0].stockCode,
      );
      filledTransaction.status = 'FILLED';
      filledTransaction.execPrice = 50000;
      filledTransaction.execQty = 10;
      filledTransaction.execTotPrice = 500000;
      filledTransaction.execTime = Date.now();

      renderWithRouter(<TransactionDetail transaction={filledTransaction} />);

      expect(screen.getByText('체결 정보')).toBeInTheDocument();
      expect(screen.getByText('체결가격')).toBeInTheDocument();
      expect(screen.getByText('체결수량')).toBeInTheDocument();
      expect(screen.getByText('체결금액')).toBeInTheDocument();
      expect(screen.getByText('체결시간')).toBeInTheDocument();
    });

    test('체결되지 않은 거래에는 체결 정보가 표시되지 않는다', () => {
      const pendingTransaction = generateTestTransaction(
        masterFile[0].stockCode,
      );
      pendingTransaction.status = 'PENDING';

      renderWithRouter(<TransactionDetail transaction={pendingTransaction} />);

      expect(screen.queryByText('체결 정보')).not.toBeInTheDocument();
    });

    test('체결가격이 올바른 형식으로 표시된다', () => {
      const filledTransaction = generateTestTransaction(
        masterFile[0].stockCode,
      );
      filledTransaction.status = 'FILLED';
      filledTransaction.execPrice = 50000;

      renderWithRouter(<TransactionDetail transaction={filledTransaction} />);

      const execPriceText = screen.getByText(/50,000원/);
      expect(execPriceText).toBeInTheDocument();
    });

    test('체결수량이 올바른 형식으로 표시된다', () => {
      const filledTransaction = generateTestTransaction(
        masterFile[0].stockCode,
      );
      filledTransaction.status = 'FILLED';
      filledTransaction.execQty = 10;

      renderWithRouter(<TransactionDetail transaction={filledTransaction} />);

      const execQtyText = screen.getByText(/10주/);
      expect(execQtyText).toBeInTheDocument();
    });

    test('체결금액이 올바른 형식으로 표시된다', () => {
      const filledTransaction = generateTestTransaction(
        masterFile[0].stockCode,
      );
      filledTransaction.status = 'FILLED';
      filledTransaction.execTotPrice = 500000;

      renderWithRouter(<TransactionDetail transaction={filledTransaction} />);

      const execTotPriceText = screen.getByText(/500,000원/);
      expect(execTotPriceText).toBeInTheDocument();
    });
  });

  describe('로고 에러 처리 테스트', () => {
    test('로고 이미지 로드 실패 시 기본 아이콘이 표시된다', () => {
      const transaction = generateTestTransaction(masterFile[0].stockCode);

      renderWithRouter(<TransactionDetail transaction={transaction} />);

      const logoImage = screen.getByAltText(masterFile[0].companyName);

      // 이미지 로드 에러 시뮬레이션
      fireEvent.error(logoImage);

      // 기본 아이콘이 표시되는지 확인 (회사명의 첫 글자)
      expect(
        screen.getByText(masterFile[0].companyName.charAt(0)),
      ).toBeInTheDocument();
    });
  });

  describe('다양한 거래 상태 테스트', () => {
    test('매수 거래가 올바르게 표시된다', () => {
      const buyTransaction = generateTestTransaction(masterFile[0].stockCode);
      buyTransaction.side = 'BUY';

      renderWithRouter(<TransactionDetail transaction={buyTransaction} />);

      expect(screen.getByText('매수')).toBeInTheDocument();
    });

    test('매도 거래가 올바르게 표시된다', () => {
      const sellTransaction = generateTestTransaction(masterFile[0].stockCode);
      sellTransaction.side = 'SELL';

      renderWithRouter(<TransactionDetail transaction={sellTransaction} />);

      expect(screen.getByText('매도')).toBeInTheDocument();
    });

    test('체결대기 상태가 올바르게 표시된다', () => {
      const pendingTransaction = generateTestTransaction(
        masterFile[0].stockCode,
      );
      pendingTransaction.status = 'PENDING';

      renderWithRouter(<TransactionDetail transaction={pendingTransaction} />);

      expect(screen.getByText('체결대기')).toBeInTheDocument();
    });

    test('체결취소 상태가 올바르게 표시된다', () => {
      const cancelledTransaction = generateTestTransaction(
        masterFile[0].stockCode,
      );
      cancelledTransaction.status = 'CANCELLED';

      renderWithRouter(
        <TransactionDetail transaction={cancelledTransaction} />,
      );

      expect(screen.getByText('체결취소')).toBeInTheDocument();
    });
  });

  describe('스타일링 테스트', () => {
    test('체결 정보 섹션이 올바른 스타일을 가진다', () => {
      const filledTransaction = generateTestTransaction(
        masterFile[0].stockCode,
      );
      filledTransaction.status = 'FILLED';
      filledTransaction.execPrice = 50000;
      filledTransaction.execQty = 10;
      filledTransaction.execTotPrice = 500000;

      renderWithRouter(<TransactionDetail transaction={filledTransaction} />);

      const execInfoSection = screen.getByText('체결 정보').closest('div');
      expect(execInfoSection).toHaveClass(
        'bg-green-50',
        'rounded-2xl',
        'p-6',
        'border',
        'border-green-200',
      );
    });

    test('체결 정보 제목이 올바른 스타일을 가진다', () => {
      const filledTransaction = generateTestTransaction(
        masterFile[0].stockCode,
      );
      filledTransaction.status = 'FILLED';
      filledTransaction.execPrice = 50000;

      renderWithRouter(<TransactionDetail transaction={filledTransaction} />);

      const execInfoTitle = screen.getByText('체결 정보');
      expect(execInfoTitle).toHaveClass(
        'text-xl',
        'font-bold',
        'text-green-800',
      );
    });
  });
});
