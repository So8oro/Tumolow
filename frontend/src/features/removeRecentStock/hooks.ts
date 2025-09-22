import { useMutation, useQueryClient } from '@tanstack/react-query';
import { removeRecentStock } from '@/entities/recentStock/model';

export const useRemoveRecentStock = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (stockCode: string) => removeRecentStock(stockCode),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recentStock'] });
    },
  });
};
