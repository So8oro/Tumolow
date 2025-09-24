import { api } from '@/shared/api/api';
import { handleFetchError } from '@/shared';

// 회원탈퇴
export const deleteUser = async () => {
  try {
    const response = await api.delete('/oauth2/authorization/kakao/users/withdraw');
    return response.data;
  } catch (error) {
    handleFetchError(error, '회원탈퇴에 실패했습니다');
    return null;
  }
};
