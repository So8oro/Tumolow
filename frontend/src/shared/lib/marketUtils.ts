/**
 * 시장 관련 유틸리티 함수들
 */

/**
 * 현재 시장 상태 확인 (9:00-15:20 장중, 나머지 장마감)
 */
export const getMarketStatus = (): '장중' | '장마감' => {
  const now = new Date();
  const hour = now.getHours();
  const minute = now.getMinutes();
  const currentTime = hour * 60 + minute;
  
  const marketOpen = 9 * 60; // 9:00
  const marketClose = 15 * 60 + 20; // 15:20
  
  return currentTime >= marketOpen && currentTime <= marketClose ? '장중' : '장마감';
};

/**
 * 시장 상태에 따른 스타일 클래스 반환
 */
export const getMarketStatusStyles = (status: '장중' | '장마감') => {
  const baseStyles = "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border";
  
  if (status === '장중') {
    return {
      container: `${baseStyles} bg-emerald-50 text-emerald-700 border-emerald-200`,
      dot: "w-1 h-1 rounded-full mr-1 bg-emerald-500"
    };
  }
  
  return {
    container: `${baseStyles} bg-gray-50 text-gray-600 border-gray-200`,
    dot: "w-1 h-1 rounded-full mr-1 bg-gray-400"
  };
};

/**
 * 현재 시간을 한국 시간 형식으로 포맷팅
 */
export const formatCurrentTime = (): string => {
  const now = new Date();
  return now.toLocaleTimeString("ko-KR", { 
    hour: "2-digit", 
    minute: "2-digit", 
    hour12: false 
  });
};

