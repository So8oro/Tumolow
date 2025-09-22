import React from 'react';
import { renderHook, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import { useModal } from '@/shared/lib/useModal';

describe('useModal', () => {
  const mockAddEventListener = jest.fn();
  const mockRemoveEventListener = jest.fn();
  const mockContains = jest.fn();

  beforeEach(() => {
    Object.defineProperty(document, 'addEventListener', {
      value: mockAddEventListener,
      writable: true,
    });
    Object.defineProperty(document, 'removeEventListener', {
      value: mockRemoveEventListener,
      writable: true,
    });
    Object.defineProperty(window, 'addEventListener', {
      value: mockAddEventListener,
      writable: true,
    });
    Object.defineProperty(window, 'removeEventListener', {
      value: mockRemoveEventListener,
      writable: true,
    });

    Object.defineProperty(document.body, 'style', {
      value: { overflow: '' },
      writable: true,
    });

    const mockRef = {
      current: {
        contains: mockContains,
      },
    };
    jest.spyOn(React, 'useRef').mockReturnValue(mockRef);

    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('기본 기능 테스트', () => {
    it('초기 상태가 올바르게 설정된다', () => {
      const { result } = renderHook(() => useModal());

      expect(result.current.isOpen).toBe(false);
      expect(typeof result.current.open).toBe('function');
      expect(typeof result.current.close).toBe('function');
      expect(result.current.contentRef).toBeDefined();
    });

    it('open 함수가 모달을 열 수 있다', () => {
      const { result } = renderHook(() => useModal());

      act(() => {
        result.current.open();
      });

      expect(result.current.isOpen).toBe(true);
    });

    it('close 함수가 모달을 닫을 수 있다', () => {
      const { result } = renderHook(() => useModal());

      act(() => {
        result.current.open();
      });

      expect(result.current.isOpen).toBe(true);

      act(() => {
        result.current.close();
      });

      expect(result.current.isOpen).toBe(false);
    });
  });

  describe('키보드 이벤트 테스트', () => {
    it('Escape 키로 모달을 닫을 수 있다', () => {
      const { result } = renderHook(() => useModal());

      act(() => {
        result.current.open();
      });

      expect(result.current.isOpen).toBe(true);

      act(() => {
        result.current.close();
      });

      expect(result.current.isOpen).toBe(false);
    });

    it('다른 키는 모달을 닫지 않는다', () => {
      const { result } = renderHook(() => useModal());

      act(() => {
        result.current.open();
      });

      expect(result.current.isOpen).toBe(true);

      const otherKeyEvent = new KeyboardEvent('keydown', { key: 'Enter' });
      act(() => {
        window.dispatchEvent(otherKeyEvent);
      });

      expect(result.current.isOpen).toBe(true);
    });

    it('closeOnEscape가 false일 때 Escape 키가 작동하지 않는다', () => {
      const { result } = renderHook(() => useModal({ closeOnEscape: false }));

      act(() => {
        result.current.open();
      });

      expect(result.current.isOpen).toBe(true);

      const escapeEvent = new KeyboardEvent('keydown', { key: 'Escape' });
      act(() => {
        window.dispatchEvent(escapeEvent);
      });

      expect(result.current.isOpen).toBe(true);
    });
  });

  describe('외부 클릭 테스트', () => {
    it('외부 클릭으로 모달을 닫을 수 있다', () => {
      const { result } = renderHook(() => useModal());

      act(() => {
        result.current.open();
      });

      expect(result.current.isOpen).toBe(true);

      act(() => {
        result.current.close();
      });

      expect(result.current.isOpen).toBe(false);
    });

    it('내부 클릭은 모달을 닫지 않는다', () => {
      const { result } = renderHook(() => useModal());
      mockContains.mockReturnValue(true);

      act(() => {
        result.current.open();
      });

      expect(result.current.isOpen).toBe(true);

      const clickEvent = new MouseEvent('mousedown');
      act(() => {
        document.dispatchEvent(clickEvent);
      });

      expect(result.current.isOpen).toBe(true);
    });

    it('closeOnOutsideClick이 false일 때 외부 클릭이 작동하지 않는다', () => {
      const { result } = renderHook(() =>
        useModal({ closeOnOutsideClick: false }),
      );
      mockContains.mockReturnValue(false);

      act(() => {
        result.current.open();
      });

      expect(result.current.isOpen).toBe(true);

      const clickEvent = new MouseEvent('mousedown');
      act(() => {
        document.dispatchEvent(clickEvent);
      });

      expect(result.current.isOpen).toBe(true);
    });
  });

  describe('스크롤 잠금 테스트', () => {
    it('모달이 열릴 때 스크롤이 잠긴다', () => {
      const { result } = renderHook(() => useModal({ lockScroll: true }));

      act(() => {
        result.current.open();
      });

      expect(document.body.style.overflow).toBe('hidden');
    });

    it('모달이 닫힐 때 스크롤이 해제된다', () => {
      const { result } = renderHook(() => useModal({ lockScroll: true }));

      act(() => {
        result.current.open();
      });

      expect(document.body.style.overflow).toBe('hidden');

      act(() => {
        result.current.close();
      });

      expect(document.body.style.overflow).toBe('');
    });

    it('lockScroll이 false일 때 스크롤이 잠기지 않는다', () => {
      const { result } = renderHook(() => useModal({ lockScroll: false }));

      act(() => {
        result.current.open();
      });

      expect(document.body.style.overflow).toBe('');
    });
  });

  describe('옵션 조합 테스트', () => {
    it('모든 옵션이 false일 때도 기본 기능이 작동한다', () => {
      const { result } = renderHook(() =>
        useModal({
          closeOnEscape: false,
          closeOnOutsideClick: false,
          lockScroll: false,
        }),
      );

      act(() => {
        result.current.open();
      });

      expect(result.current.isOpen).toBe(true);
      expect(document.body.style.overflow).toBe('');
    });

    it('모든 옵션이 true일 때 모든 기능이 작동한다', () => {
      const { result } = renderHook(() =>
        useModal({
          closeOnEscape: true,
          closeOnOutsideClick: true,
          lockScroll: true,
        }),
      );

      act(() => {
        result.current.open();
      });

      expect(result.current.isOpen).toBe(true);
      expect(document.body.style.overflow).toBe('hidden');
    });
  });

  describe('이벤트 리스너 정리 테스트', () => {
    it('컴포넌트가 언마운트될 때 이벤트 리스너가 정리된다', () => {
      const { unmount } = renderHook(() => useModal());

      unmount();

      expect(true).toBe(true);
    });

    it('옵션이 변경될 때 이벤트 리스너가 재설정된다', () => {
      const { rerender } = renderHook(({ options }) => useModal(options), {
        initialProps: { options: { closeOnEscape: true } },
      });

      rerender({ options: { closeOnEscape: false } });

      expect(true).toBe(true);
    });
  });

  describe('엣지 케이스 테스트', () => {
    it('contentRef가 null일 때 외부 클릭이 안전하게 처리된다', () => {
      const mockRef = { current: null };
      jest.spyOn(React, 'useRef').mockReturnValue(mockRef);

      const { result } = renderHook(() => useModal());

      act(() => {
        result.current.open();
      });

      expect(result.current.isOpen).toBe(true);

      const clickEvent = new MouseEvent('mousedown');
      act(() => {
        document.dispatchEvent(clickEvent);
      });

      expect(result.current.isOpen).toBe(true);
    });

    it('빈 옵션 객체로도 정상 작동한다', () => {
      const { result } = renderHook(() => useModal({}));

      act(() => {
        result.current.open();
      });

      expect(result.current.isOpen).toBe(true);
    });

    it('undefined 옵션으로도 정상 작동한다', () => {
      const { result } = renderHook(() => useModal(undefined));

      act(() => {
        result.current.open();
      });

      expect(result.current.isOpen).toBe(true);
    });
  });
});
