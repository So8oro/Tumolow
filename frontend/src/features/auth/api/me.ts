import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { getMe, postGuestLogin } from '@/entities/user/model/requests';

const THIRTY_MINUTES_IN_MS = 1000 * 60 * 30;

export function useMe() {
  return useQuery({
    queryKey: ['me'],
    queryFn: getMe,
    staleTime: THIRTY_MINUTES_IN_MS,
    refetchInterval: THIRTY_MINUTES_IN_MS,
    retry: false,
  });
}

export function useGuestLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: postGuestLogin,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['me'] });
    },
  });
}
