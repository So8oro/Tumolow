import { api } from '@/shared/api/api';

// 회원탈퇴
export const deleteUser = async () => {
  const response = await api.delete('/oauth2/authorization/kakao/users/withdraw');
  return response.data;
};
