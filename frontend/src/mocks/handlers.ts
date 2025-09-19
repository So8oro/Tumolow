import { stockHandlers } from '@mocks/stockHandlers';
import { userHandlers } from '@mocks/userHandlers';
import { interestHandlers } from '@/mocks/interestHandlers';
import { realtimechartHandlers } from '@/mocks/realtimechartHandlers';
import { recentStockHandlers } from '@/mocks/recentStockHandlers';

export const handlers = [
  ...userHandlers,
  ...stockHandlers,
  ...interestHandlers,
  ...realtimechartHandlers,
  ...recentStockHandlers,
];
