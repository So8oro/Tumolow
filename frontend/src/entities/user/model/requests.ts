import useUserStore from '@/entities/user/model/useUserStore';
import { api } from '@/shared/api/api';
import { handleFetchError } from '@/shared';

export const getMe = async () => {
  try {
    const response = await api.get('/api/users/me');

    // API 응답 구조에 따라 안전하게 데이터 추출
    const userData = response.data.data || response.data;

    if (userData && userData.nickname) {
      useUserStore.getState().setNickname(userData.nickname);
    }

    if (userData && (userData.userId || userData.id)) {
      useUserStore.getState().setUserId(Number(userData.userId || userData.id));
    }

    return response.data;
  } catch (error) {
    console.warn('getMe API 호출 실패:', error);

    // API 호출 실패 시 스토어 초기화 (로그인 버튼 표시)
    useUserStore.getState().setNickname('');
    useUserStore.getState().setUserId(0);

    return null;
  }
};

export const postGuestLogin = async () => {
  try {
    const response = await api.post('/api/login/guest');
    return response.data;
  } catch (error) {
    handleFetchError(error, '게스트 로그인에 실패했습니다');
    return null;
  }
};
