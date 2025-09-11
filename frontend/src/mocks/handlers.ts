import { stockHandlers } from '@mocks/stockHandlers';
import { userHandlers } from '@mocks/userHandlers';

export const handlers = [...userHandlers, ...stockHandlers];
