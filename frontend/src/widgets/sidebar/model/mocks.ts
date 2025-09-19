import { MyInvestmentStock } from '@/widgets/sidebar/model/constants';
import { InterestStockResponse } from '@/entities/interestStock/model/response';

export const interestStockMock: InterestStockResponse = {
  Out: [
    {
      stockCode: '005930',
      price: 60100,
      change: -900,
      changeRate: -1.48,
    },
    {
      stockCode: '004170',
      price: 2850,
      change: 50,
      changeRate: 1.78,
    },
    {
      stockCode: '004490',
      price: 2850,
      change: 50,
      changeRate: 1.78,
    },
  ],
};

export const myInvestmentStockMock: MyInvestmentStock[] = [
  {
    stockCode: '005930',
    price: 60100,
    avgPrice: 60000,
    qty: 50,
  },
  {
    stockCode: '004490',
    price: 62850,
    avgPrice: 60000,
    qty: 100,
  },
  {
    stockCode: '004170',
    price: 62850,
    avgPrice: 60000,
    qty: 100,
  },
];
