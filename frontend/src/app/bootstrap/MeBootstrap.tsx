import { useMe } from '@/features/auth/api/me';
import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';

export default function MeBootstrap() {
  const queryClient = useQueryClient();

  // OAuth 로그인 후 페이지 로드 시 쿼리 캐시 무효화
  useEffect(() => {
    // URL에 OAuth 관련 파라미터가 있는지 확인 (예: code, state 등)
    const urlParams = new URLSearchParams(window.location.search);
    const hasOAuthParams = urlParams.has('code') || urlParams.has('state');

    if (hasOAuthParams) {
      // OAuth 로그인 후이므로 me 쿼리를 무효화하여 새로 호출
      queryClient.invalidateQueries({ queryKey: ['me'] });
    }
  }, [queryClient]);

  const { data, error, isLoading } = useMe({ suspense: false });

  // 에러가 있어도 로그만 출력하고 계속 진행 (UI 뼈대는 표시)
  if (error) {
    console.warn(
      'MeBootstrap: 사용자 정보 로드 실패, UI 뼈대는 표시됩니다:',
      error,
    );
  }

  return null;
}
