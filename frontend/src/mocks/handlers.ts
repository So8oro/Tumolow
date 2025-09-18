import { stockHandlers } from '@mocks/stockHandlers';
import { userHandlers } from '@mocks/userHandlers';
import { interestHandlers } from '@/mocks/interestHandlers';
import { realtimechartHandlers } from '@/mocks/realtimechartHandlers';
import { meHandlers } from '@mocks/meHandlers';

export const handlers = [
  ...userHandlers,
  ...stockHandlers,
  ...interestHandlers,
  ...realtimechartHandlers,
  ...meHandlers,
];
