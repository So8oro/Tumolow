import { useMe } from '@/features/auth/api/me';
import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import useUserStore from '@/entities/user/model/useUserStore';

export default function MeBootstrap() {
  const queryClient = useQueryClient();

  // OAuth 로그인 후 페이지 로드 시 쿼리 캐시 무효화
  useEffect(() => {
    // URL에 OAuth 관련 파라미터가 있는지 확인
    const urlParams = new URLSearchParams(window.location.search);
    const hasOAuthParams =
      urlParams.has('code') ||
      urlParams.has('state') ||
      urlParams.has('token') ||
      urlParams.has('access_token') ||
      urlParams.has('refresh_token');

    if (hasOAuthParams) {
      // OAuth 로그인 후이므로 me 쿼리를 무효화하여 새로 호출
      queryClient.invalidateQueries({ queryKey: ['me'] });

      // URL에서 토큰 파라미터 처리
      const accessToken = urlParams.get('access_token');
      const refreshToken = urlParams.get('refresh_token');

      if (accessToken) {
        localStorage.setItem('accessToken', accessToken);
      }
      if (refreshToken) {
        localStorage.setItem('refreshToken', refreshToken);
      }

      // URL에서 토큰 파라미터 제거 (보안상)
      if (accessToken || refreshToken) {
        const newUrl = new URL(window.location.href);
        newUrl.searchParams.delete('access_token');
        newUrl.searchParams.delete('refresh_token');
        window.history.replaceState({}, '', newUrl.toString());
      }
    }
  }, [queryClient]);

  const { data, error, isLoading } = useMe();

  // useMe 데이터가 변경될 때 UserStore 업데이트
  useEffect(() => {
    if (data && !error) {
      const userData = data.data || data;

      if (userData && userData.nickname) {
        useUserStore.getState().setNickname(userData.nickname);
      }

      if (userData && (userData.userId || userData.id)) {
        useUserStore
          .getState()
          .setUserId(Number(userData.userId || userData.id));
      }
    } else if (error && (error as any)?.response?.status !== 401) {
      // 401 에러가 아닌 경우에만 스토어 초기화 (토큰 갱신 중일 수 있음)
      console.warn('MeBootstrap: 사용자 정보 로드 실패:', error);
      useUserStore.getState().setNickname('');
      useUserStore.getState().setUserId(0);
    }
  }, [data, error]);

  // 에러가 있어도 로그만 출력하고 계속 진행 (UI 뼈대는 표시)
  if (error) {
    console.warn(
      'MeBootstrap: 사용자 정보 로드 실패, UI 뼈대는 표시됩니다:',
      error,
    );
  }

  return null;
}
