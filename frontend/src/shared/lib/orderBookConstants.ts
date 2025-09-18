/**
 * 호가창 관련 상수들
 */

// 색상 팔레트
export const ORDER_BOOK_COLORS = {
  BID: { text: 'text-[#F04452]', bgSoft: 'bg-[#FFE8EA]' },
  ASK: { text: 'text-[#3182F6]', bgSoft: 'bg-[#E9F2FE]' },
} as const;

// 호가창 설정
export const ORDER_BOOK_CONFIG = {
  MAX_VOLUME_PERCENTAGE: 50,
  TRANSITION_DURATION: 'duration-300',
  TRANSITION_EASING: 'ease-out',
} as const;
