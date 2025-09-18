import { stockHandlers } from '@mocks/stockHandlers';
import { userHandlers } from '@mocks/userHandlers';
import { meHandlers } from '@mocks/meHandlers';

export const handlers = [...userHandlers, ...stockHandlers, ...meHandlers];
