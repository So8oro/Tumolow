import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getMe, postGuestLogin } from '@/entities/user/model/requests';

const FIVE_MINUTES_IN_MS = 1000 * 60 * 5;

export function useMe() {
  return useQuery({
    queryKey: ['me'],
    queryFn: getMe,
    staleTime: FIVE_MINUTES_IN_MS,
    retry: false,
    throwOnError: false, // 에러가 발생해도 컴포넌트가 깨지지 않도록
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
