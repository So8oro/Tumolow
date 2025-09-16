import {
  getStockMetadata,
  getStockInitialCandle,
  getStockCandle,
} from '@/entities/stock/model/requests';
import { useSuspenseQuery } from '@tanstack/react-query';

const useStockMetadata = (stockCode: string) => {
  const { data } = useSuspenseQuery({
    queryKey: ['stockMetadata', stockCode],
    queryFn: () => getStockMetadata(stockCode),
  });
  return { data };
};

const useStockInitialCandle = (stockCode: string, interval: string) => {
  const { data } = useSuspenseQuery({
    queryKey: ['stockInitialCandle', stockCode, interval],
    queryFn: () => getStockInitialCandle(stockCode, interval),
  });
  return { data };
};

const useStockCandle = (
  stockCode: string,
  interval: string,
  from: number,
  to: number,
) => {
  const { data } = useSuspenseQuery({
    queryKey: ['stockCandle', stockCode, interval, from, to],
    queryFn: () => getStockCandle(stockCode, interval, from, to),
  });
  return { data };
};

export { useStockMetadata, useStockInitialCandle, useStockCandle };
