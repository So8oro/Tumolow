export const SEARCH_CONFIG = {
  POLLING_INTERVAL: 5000, // 5초
  MAX_RECOMMENDED_STOCKS: 5,
  MODAL_ANIMATION_DURATION: 300,
  FADE_ANIMATION_DURATION: 200,
} as const;

export const SEARCH_PLACEHOLDERS = {
  MODAL: '종목명 또는 종목코드로 검색하세요',
  HEADER: '를 눌러 검색하세요',
} as const;

export const KEYBOARD_SHORTCUTS = {
  ESCAPE: 'Escape',
  ENTER: 'Enter',
  ARROW_UP: 'ArrowUp',
  ARROW_DOWN: 'ArrowDown',
  SEARCH_TRIGGER: '/',
} as const;
