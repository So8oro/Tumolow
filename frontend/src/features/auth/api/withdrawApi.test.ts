import { deleteUser } from './withdrawApi';
import { api } from '@/shared/api/api';

// api 모킹
jest.mock('@/shared/api/api', () => ({
  api: {
    delete: jest.fn(),
  },
}));

const mockApi = api as jest.Mocked<typeof api>;

describe('withdrawApi', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deleteUser가 올바른 엔드포인트로 DELETE 요청을 보내야 한다', async () => {
    const mockResponse = { data: { message: '회원탈퇴가 완료되었습니다.' } };
    mockApi.delete.mockResolvedValue(mockResponse);

    const result = await deleteUser();

    expect(mockApi.delete).toHaveBeenCalledWith('/oauth2/authorization/kakao/users/withdraw');
    expect(result).toEqual(mockResponse.data);
  });

  it('deleteUser가 API 에러 발생 시 null을 반환해야 한다', async () => {
    const mockError = new Error('API Error');
    mockApi.delete.mockRejectedValue(mockError);

    const result = await deleteUser();
    expect(result).toBeNull();
    expect(mockApi.delete).toHaveBeenCalledWith('/oauth2/authorization/kakao/users/withdraw');
  });
});
