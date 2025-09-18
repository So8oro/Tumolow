import { useMutation, useQueryClient } from '@tanstack/react-query';
import { postInterestStock } from '@/features/postInterestStock/api/requests';

export const usePostInterestStock = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (stockCode: string) => postInterestStock(stockCode),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['interestStock'] });
    },
  });
};
