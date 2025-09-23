import { stockHandlers } from '@mocks/stockHandlers';
import { userHandlers } from '@mocks/userHandlers';
import { interestHandlers } from '@/mocks/interestHandlers';
import { realtimechartHandlers } from '@/mocks/realtimechartHandlers';
import { tradeExecutionHandlers } from '@/mocks/tradeExecutionHandlers';
import { orderHandlers } from '@/mocks/orderHandlers';
import { meHandlers } from '@mocks/meHandlers';
import { mypageHandlers } from '@/mocks/mypageHandlers';
import { myinvestHandlers } from '@/mocks/myinvestHandlers';
import { recentStockHandlers } from '@/mocks/recentStockHandlers';
import { chatHandlers } from '@/mocks/chatHandlers';
import { competitionHandlers } from '@/mocks/competitionHandlers';
import { competitionDetailHandlers } from '@/mocks/competitionDetailHandlers';
import { rankingHandlers } from '@/mocks/rankingHandlers';
import { executionHandlers } from '@/mocks/executionHandlers';

export const handlers = [
  ...userHandlers,
  ...stockHandlers,
  ...interestHandlers,
  ...realtimechartHandlers,
  ...tradeExecutionHandlers,
  ...orderHandlers,
  ...meHandlers,
  ...mypageHandlers,
  ...myinvestHandlers,
  ...recentStockHandlers,
  ...chatHandlers,
  ...competitionHandlers,
  ...competitionDetailHandlers,
  ...rankingHandlers,
  ...executionHandlers,
];
