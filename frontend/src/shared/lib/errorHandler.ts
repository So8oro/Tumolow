import { toast } from 'sonner';

/**
 * HTTP 에러를 처리하고 적절한 토스트 메시지를 표시하는 함수
 * @param error - 발생한 에러 객체
 * @param customMessage - 커스텀 에러 메시지 (선택사항)
 */
export const handleFetchError = (error: unknown, customMessage?: string) => {
  console.error('Fetch error:', error);

  // 커스텀 메시지가 있으면 우선 사용
  if (customMessage) {
    toast.error(customMessage, {
      description: '잠시 후 다시 시도해주세요.',
      duration: 3000,
    });
    return;
  }

  // 에러 타입에 따른 처리
  if (error instanceof Error) {
    const message = error.message.toLowerCase();

    if (message.includes('403') || message.includes('unauthorized')) {
      toast.error('인증이 필요합니다', {
        description: '로그인 후 다시 시도해주세요.',
        duration: 3000,
      });
    } else if (message.includes('404') || message.includes('not found')) {
      toast.error('요청한 데이터를 찾을 수 없습니다', {
        description: '잠시 후 다시 시도해주세요.',
        duration: 3000,
      });
    } else if (
      message.includes('500') ||
      message.includes('internal server error')
    ) {
      toast.error('서버 오류가 발생했습니다', {
        description: '잠시 후 다시 시도해주세요.',
        duration: 3000,
      });
    } else if (message.includes('network') || message.includes('fetch')) {
      toast.error('네트워크 연결을 확인해주세요', {
        description: '인터넷 연결 상태를 확인하고 다시 시도해주세요.',
        duration: 3000,
      });
    } else {
      toast.error('오류가 발생했습니다', {
        description: '잠시 후 다시 시도해주세요.',
        duration: 3000,
      });
    }
  } else if (typeof error === 'object' && error !== null && 'status' in error) {
    // Response 객체인 경우
    const status = (error as any).status;
    if (status === 403) {
      toast.error('인증이 필요합니다', {
        description: '로그인 후 다시 시도해주세요.',
        duration: 3000,
      });
    } else if (status === 404) {
      toast.error('요청한 데이터를 찾을 수 없습니다', {
        description: '잠시 후 다시 시도해주세요.',
        duration: 3000,
      });
    } else if (status >= 500) {
      toast.error('서버 오류가 발생했습니다', {
        description: '잠시 후 다시 시도해주세요.',
        duration: 3000,
      });
    } else {
      toast.error('오류가 발생했습니다', {
        description: '잠시 후 다시 시도해주세요.',
        duration: 3000,
      });
    }
  } else {
    toast.error('알 수 없는 오류가 발생했습니다', {
      description: '페이지를 새로고침해주세요.',
      duration: 3000,
    });
  }
};

/**
 * fetch 요청을 래핑하여 에러 처리를 자동화하는 함수
 * @param fetchPromise - fetch 요청 Promise
 * @param customErrorMessage - 커스텀 에러 메시지 (선택사항)
 * @returns 성공 시 데이터, 실패 시 null 반환
 */
export const safeFetch = async <T>(
  fetchPromise: Promise<T>,
  customErrorMessage?: string,
): Promise<T | null> => {
  try {
    const result = await fetchPromise;
    return result;
  } catch (error) {
    handleFetchError(error, customErrorMessage);
    return null;
  }
};
