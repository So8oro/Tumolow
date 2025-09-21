import { KEYBOARD_SHORTCUTS } from '../model/constants';

/**
 * 키보드 이벤트 타입
 */
export type KeyboardHandler = (e: React.KeyboardEvent) => void;
export type DocumentKeyboardHandler = (e: KeyboardEvent) => void;

/**
 * 키보드 네비게이션 핸들러 생성
 */
export const createKeyboardNavigationHandler = <T>(
  items: T[],
  selectedIndex: number,
  setSelectedIndex: (updater: (prev: number) => number) => void,
  onSelect: (item: T) => void
): KeyboardHandler => {
  return (e: React.KeyboardEvent) => {
    switch (e.key) {
      case KEYBOARD_SHORTCUTS.ARROW_DOWN:
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < items.length - 1 ? prev + 1 : 0
        );
        break;
      case KEYBOARD_SHORTCUTS.ARROW_UP:
        e.preventDefault();
        setSelectedIndex(prev => 
          prev > 0 ? prev - 1 : items.length - 1
        );
        break;
      case KEYBOARD_SHORTCUTS.ENTER:
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < items.length) {
          onSelect(items[selectedIndex]);
        }
        break;
    }
  };
};

/**
 * ESC 키 핸들러 생성 (Document 이벤트용)
 */
export const createEscapeHandler = (onClose: () => void): DocumentKeyboardHandler => {
  return (e: KeyboardEvent) => {
    if (e.key === KEYBOARD_SHORTCUTS.ESCAPE) {
      onClose();
    }
  };
};

/**
 * 검색 트리거 키 핸들러 생성
 */
export const createSearchTriggerHandler = (onOpen: () => void): DocumentKeyboardHandler => {
  return (e: KeyboardEvent) => {
    if (e.key === KEYBOARD_SHORTCUTS.SEARCH_TRIGGER) {
      e.preventDefault();
      onOpen();
    }
  };
};
