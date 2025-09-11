import { getStockMetadata } from '@/entities/stock/model/requests';
import { useQuery } from '@tanstack/react-query';

const useStockMetadata = (stockCode: string) => {
  const { data, isLoading, error } = useQuery({
    queryKey: ['stockMetadata', stockCode],
    queryFn: () => getStockMetadata(stockCode),
  });
  return { data, isLoading, error };
};

export { useStockMetadata };
