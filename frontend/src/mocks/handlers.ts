import { stockHandlers } from '@mocks/stockHandlers';
import { userHandlers } from '@mocks/userHandlers';
import { interestHandlers } from '@/mocks/interestHandlers';
import { realtimechartHandlers } from '@/mocks/realtimechartHandlers';
import { tradeExecutionHandlers } from '@/mocks/tradeExecutionHandlers';
import { orderHandlers } from '@/mocks/orderHandlers';

export const handlers = [
  ...userHandlers,
  ...stockHandlers,
  ...interestHandlers,
  ...realtimechartHandlers,
  ...tradeExecutionHandlers,
  ...orderHandlers,
];
