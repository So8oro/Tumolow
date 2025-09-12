import {
  getStockMetadata,
  getStockInitialCandle,
} from '@/entities/stock/model/requests';
import { useSuspenseQuery } from '@tanstack/react-query';

const useStockMetadata = (stockCode: string) => {
  const { data, error } = useSuspenseQuery({
    queryKey: ['stockMetadata', stockCode],
    queryFn: () => getStockMetadata(stockCode),
  });
  return { data, error };
};

const useStockInitialCandle = (stockCode: string) => {
  const { data, error } = useSuspenseQuery({
    queryKey: ['stockInitialCandle', stockCode],
    queryFn: () => getStockInitialCandle(stockCode),
  });
  return { data, error };
};

export { useStockMetadata, useStockInitialCandle };
