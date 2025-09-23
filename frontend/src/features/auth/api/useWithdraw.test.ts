import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import React from 'react';
import { useWithdraw } from './useWithdraw';
import { deleteUser } from './withdrawApi';
import { toast } from 'sonner';

// deleteUser API 모킹
jest.mock('./withdrawApi', () => ({
  deleteUser: jest.fn(),
}));

// toast 모킹
jest.mock('sonner', () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
  },
}));

// useNavigate 모킹
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

const mockDeleteUser = deleteUser as jest.MockedFunction<typeof deleteUser>;
const mockToast = toast as jest.Mocked<typeof toast>;

// QueryClient 생성
const createTestQueryClient = () => new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
    },
  },
});

const wrapper = ({ children }: { children: React.ReactNode }) => {
  const queryClient = createTestQueryClient();
  return React.createElement(
    QueryClientProvider,
    { client: queryClient },
    React.createElement(MemoryRouter, {}, children)
  );
};

describe('useWithdraw', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('회원탈퇴 성공 시 성공 토스트와 리다이렉트가 실행되어야 한다', async () => {
    const mockResponse = { message: '회원탈퇴가 완료되었습니다.' };
    mockDeleteUser.mockResolvedValue(mockResponse);

    const { result } = renderHook(() => useWithdraw(), { wrapper });

    result.current.mutate();

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(mockToast.success).toHaveBeenCalledWith('회원탈퇴가 완료되었습니다.');
    expect(mockNavigate).toHaveBeenCalledWith('/login');
  });

  it('회원탈퇴 실패 시 에러 토스트가 표시되어야 한다', async () => {
    const mockError = new Error('API Error');
    mockDeleteUser.mockRejectedValue(mockError);

    const { result } = renderHook(() => useWithdraw(), { wrapper });

    result.current.mutate();

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(mockToast.error).toHaveBeenCalledWith('회원탈퇴 중 오류가 발생했습니다.');
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('mutation 함수가 올바르게 설정되어야 한다', () => {
    const { result } = renderHook(() => useWithdraw(), { wrapper });

    expect(result.current.mutate).toBeDefined();
    expect(typeof result.current.mutate).toBe('function');
  });
});
