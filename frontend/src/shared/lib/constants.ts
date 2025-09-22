/**
 * 공통 상수 정의 (범용적으로 사용 가능한 것만)
 */

// 에러 메시지 (범용)
export const ERROR_MESSAGES = {
  UNKNOWN_ERROR: "알 수 없는 오류가 발생했습니다",
  NETWORK_ERROR: "네트워크 오류가 발생했습니다",
} as const;

// 성공 메시지 (범용)
export const SUCCESS_MESSAGES = {
  OPERATION_SUCCESS: "작업이 완료되었습니다",
} as const;
