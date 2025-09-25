import { api } from '@/shared/api/api';
import { handleFetchError } from '@/shared';

export const getMe = async () => {
  try {
    const response = await api.get('/api/users/me');
    return response.data;
  } catch (error) {
    console.warn('getMe API 호출 실패:', error);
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
