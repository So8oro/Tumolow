import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deleteInterestStock } from '@/features/deleteInterestStock/api/requests';

export const useDeleteInterestStock = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (stockCode: string) => deleteInterestStock(stockCode),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['interestStock'] });
    },
  });
};
