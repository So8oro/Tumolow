import { getStockMetadata } from '@/entities/stock/model/requests';
import { useSuspenseQuery } from '@tanstack/react-query';

const useStockMetadata = (stockCode: string) => {
  const { data, error } = useSuspenseQuery({
    queryKey: ['stockMetadata', stockCode],
    queryFn: () => getStockMetadata(stockCode),
  });
  return { data, error };
};

export { useStockMetadata };
