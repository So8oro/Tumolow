import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode } from 'react';
import { toast } from 'sonner';

export function QueryProvider({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: { 
      queries: { 
        retry: 1, 
        refetchOnWindowFocus: false,
        throwOnError: false, // 전역적으로 에러를 throw하지 않도록 설정
      } 
    },
    queryCache: {
      onError: (error: unknown) => {
        // React Query 에러를 전역적으로 처리
        if (error instanceof Error) {
          if (error.message.includes('403')) {
            toast.error('인증이 필요합니다', {
              description: '로그인 후 다시 시도해주세요.',
              duration: 3000,
            });
          } else if (error.message.includes('404')) {
            toast.error('요청한 데이터를 찾을 수 없습니다', {
              description: '잠시 후 다시 시도해주세요.',
              duration: 3000,
            });
          } else if (error.message.includes('500')) {
            toast.error('서버 오류가 발생했습니다', {
              description: '잠시 후 다시 시도해주세요.',
              duration: 3000,
            });
          } else {
            toast.error('데이터를 불러오는데 실패했습니다', {
              description: '잠시 후 다시 시도해주세요.',
              duration: 3000,
            });
          }
        }
      },
    },
  });
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
