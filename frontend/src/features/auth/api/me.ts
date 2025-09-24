import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
  useQuery,
} from '@tanstack/react-query';
import { getMe, postGuestLogin } from '@/entities/user/model/requests';

const FIVE_MINUTES_IN_MS = 1000 * 60 * 5;

interface UseMeOptions {
  enabled?: boolean;
  suspense?: boolean;
}

export function useMe(options: UseMeOptions = {}) {
  const { enabled = true, suspense = true } = options;

  if (suspense && enabled) {
    return useSuspenseQuery({
      queryKey: ['me'],
      queryFn: getMe,
      staleTime: FIVE_MINUTES_IN_MS,
      retry: false,
    });
  }

  return useQuery({
    queryKey: ['me'],
    queryFn: getMe,
    staleTime: FIVE_MINUTES_IN_MS,
    retry: false,
    enabled,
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
