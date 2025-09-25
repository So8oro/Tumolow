/**
 * 장 마감 시간 체크 유틸리티 함수들
 */

/**
 * 현재 시간이 장 마감 시간(15:20) 이후이거나 장 시작 시간(09:00) 이전인지 확인
 * @returns {boolean} 장이 마감되었으면 true, 아니면 false
 */
export const isMarketClosed = (): boolean => {
  const now = new Date();
  const currentHour = now.getHours();
  const currentMinute = now.getMinutes();

  // 주말인 경우 (토요일: 6, 일요일: 0)
  const dayOfWeek = now.getDay();
  if (dayOfWeek === 0 || dayOfWeek === 6) {
    return true;
  }

  // 09:00 이전이거나 15:20 이후인 경우 장 마감
  if (
    currentHour < 9 ||
    currentHour > 15 ||
    (currentHour === 15 && currentMinute >= 20)
  ) {
    return true;
  }

  return false;
};

/**
 * 장 마감까지 남은 시간을 계산 (분 단위)
 * @returns {number} 장 마감까지 남은 시간 (분), 이미 마감되었으면 0
 */
export const getMinutesUntilMarketClose = (): number => {
  if (isMarketClosed()) {
    return 0;
  }

  const now = new Date();
  const marketCloseTime = new Date(now);
  marketCloseTime.setHours(15, 20, 0, 0);

  const diffMs = marketCloseTime.getTime() - now.getTime();
  return Math.max(0, Math.floor(diffMs / (1000 * 60)));
};

/**
 * 장 마감 메시지를 반환
 * @returns {string} 장 마감 메시지
 */
export const getMarketCloseMessage = (): string => {
  if (isMarketClosed()) {
    return '장이 마감되었습니다';
  }
  return '';
};

/**
 * 현재 시장 상태를 반환 (장중/장마감)
 * @returns {string} 시장 상태
 */
export const getMarketStatus = (): string => {
  if (isMarketClosed()) {
    return '장마감';
  }
  return '장중';
};

/**
 * 시장 상태에 따른 스타일을 반환
 * @param {string} status - 시장 상태
 * @returns {object} 스타일 객체
 */
export const getMarketStatusStyles = (status: string) => {
  if (status === '장중') {
    return {
      container:
        'inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200',
      dot: 'w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5',
    };
  } else {
    return {
      container:
        'inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-50 text-gray-600 border border-gray-200',
      dot: 'w-1.5 h-1.5 rounded-full bg-gray-400 mr-1.5',
    };
  }
};

/**
 * 현재 시간을 HH:MM 형식으로 포맷팅
 * @returns {string} 포맷된 시간
 */
export const formatCurrentTime = (): string => {
  const now = new Date();
  const hours = now.getHours().toString().padStart(2, '0');
  const minutes = now.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
};
