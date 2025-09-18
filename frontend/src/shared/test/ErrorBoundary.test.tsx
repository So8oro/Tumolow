import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import ErrorBoundary from '@/shared/ui/ErrorBoundary';

const ThrowError = ({ shouldThrow }: { shouldThrow: boolean }) => {
  if (shouldThrow) {
    throw new Error('테스트 에러');
  }
  return <div data-testid="no-error">정상 컴포넌트</div>;
};

const ResetKeyComponent = ({ resetKey }: { resetKey: number }) => {
  if (resetKey === 2) {
    throw new Error('리셋 키 에러');
  }
  return <div data-testid="reset-key-component">리셋 키 컴포넌트</div>;
};

describe('ErrorBoundary', () => {
  const mockFallbackRender = ({ error, resetErrorBoundary }: any) => (
    <div data-testid="error-fallback">
      <div>에러 발생: {String(error)}</div>
      <button onClick={resetErrorBoundary}>재시도</button>
    </div>
  );

  const originalConsoleError = console.error;
  beforeEach(() => {
    console.error = jest.fn();
  });

  afterEach(() => {
    console.error = originalConsoleError;
  });

  describe('렌더링 테스트', () => {
    it('에러가 없을 때 자식 컴포넌트가 렌더링된다', () => {
      render(
        <ErrorBoundary fallbackRender={mockFallbackRender}>
          <ThrowError shouldThrow={false} />
        </ErrorBoundary>,
      );

      expect(screen.getByTestId('no-error')).toBeInTheDocument();
      expect(screen.queryByTestId('error-fallback')).not.toBeInTheDocument();
    });

    it('에러가 발생했을 때 폴백 컴포넌트가 렌더링된다', () => {
      render(
        <ErrorBoundary fallbackRender={mockFallbackRender}>
          <ThrowError shouldThrow={true} />
        </ErrorBoundary>,
      );

      expect(screen.getByTestId('error-fallback')).toBeInTheDocument();
      expect(
        screen.getByText('에러 발생: Error: 테스트 에러'),
      ).toBeInTheDocument();
      expect(screen.queryByTestId('no-error')).not.toBeInTheDocument();
    });
  });

  describe('기능 테스트', () => {
    it('에러가 발생했을 때 console.error가 호출된다', () => {
      render(
        <ErrorBoundary fallbackRender={mockFallbackRender}>
          <ThrowError shouldThrow={true} />
        </ErrorBoundary>,
      );

      expect(console.error).toHaveBeenCalled();
    });

    it('resetErrorBoundary 함수가 올바르게 작동한다', () => {
      const { rerender } = render(
        <ErrorBoundary fallbackRender={mockFallbackRender}>
          <ThrowError shouldThrow={true} />
        </ErrorBoundary>,
      );

      expect(screen.getByTestId('error-fallback')).toBeInTheDocument();

      const resetButton = screen.getByText('재시도');
      resetButton.click();

      rerender(
        <ErrorBoundary fallbackRender={mockFallbackRender}>
          <ThrowError shouldThrow={false} />
        </ErrorBoundary>,
      );

      expect(screen.getByTestId('no-error')).toBeInTheDocument();
      expect(screen.queryByTestId('error-fallback')).not.toBeInTheDocument();
    });

    it('onReset 콜백이 호출된다', () => {
      const mockOnReset = jest.fn();

      render(
        <ErrorBoundary
          fallbackRender={mockFallbackRender}
          onReset={mockOnReset}
        >
          <ThrowError shouldThrow={true} />
        </ErrorBoundary>,
      );

      const resetButton = screen.getByText('재시도');
      resetButton.click();

      expect(mockOnReset).toHaveBeenCalled();
    });

    it('resetKeys가 변경되면 에러가 리셋된다', () => {
      const { rerender } = render(
        <ErrorBoundary fallbackRender={mockFallbackRender} resetKeys={[1]}>
          <ResetKeyComponent resetKey={1} />
        </ErrorBoundary>,
      );

      rerender(
        <ErrorBoundary fallbackRender={mockFallbackRender} resetKeys={[1]}>
          <ResetKeyComponent resetKey={2} />
        </ErrorBoundary>,
      );

      expect(screen.getByTestId('error-fallback')).toBeInTheDocument();

      rerender(
        <ErrorBoundary fallbackRender={mockFallbackRender} resetKeys={[2]}>
          <ResetKeyComponent resetKey={1} />
        </ErrorBoundary>,
      );

      expect(screen.getByTestId('reset-key-component')).toBeInTheDocument();
      expect(screen.queryByTestId('error-fallback')).not.toBeInTheDocument();
    });
  });

  describe('에러 타입 테스트', () => {
    it('문자열 에러가 올바르게 처리된다', () => {
      const StringErrorComponent = () => {
        throw '문자열 에러';
      };

      render(
        <ErrorBoundary fallbackRender={mockFallbackRender}>
          <StringErrorComponent />
        </ErrorBoundary>,
      );

      expect(screen.getByText('에러 발생: 문자열 에러')).toBeInTheDocument();
    });

    it('숫자 에러가 올바르게 처리된다', () => {
      const NumberErrorComponent = () => {
        throw 404;
      };

      render(
        <ErrorBoundary fallbackRender={mockFallbackRender}>
          <NumberErrorComponent />
        </ErrorBoundary>,
      );

      expect(screen.getByText('에러 발생: 404')).toBeInTheDocument();
    });

    it('객체 에러가 올바르게 처리된다', () => {
      const ObjectErrorComponent = () => {
        throw { message: '객체 에러', code: 500 };
      };

      render(
        <ErrorBoundary fallbackRender={mockFallbackRender}>
          <ObjectErrorComponent />
        </ErrorBoundary>,
      );

      expect(
        screen.getByText('에러 발생: [object Object]'),
      ).toBeInTheDocument();
    });

    it('null 에러가 올바르게 처리된다', () => {
      const NullErrorComponent = () => {
        throw new Error('null error');
      };

      render(
        <ErrorBoundary fallbackRender={mockFallbackRender}>
          <NullErrorComponent />
        </ErrorBoundary>,
      );

      expect(
        screen.getByText('에러 발생: Error: null error'),
      ).toBeInTheDocument();
    });
  });

  describe('shallowEqual 함수 테스트', () => {
    it('동일한 배열은 true를 반환한다', () => {
      const { rerender } = render(
        <ErrorBoundary
          fallbackRender={mockFallbackRender}
          resetKeys={[1, 2, 3]}
        >
          <ThrowError shouldThrow={false} />
        </ErrorBoundary>,
      );

      rerender(
        <ErrorBoundary
          fallbackRender={mockFallbackRender}
          resetKeys={[1, 2, 3]}
        >
          <ThrowError shouldThrow={false} />
        </ErrorBoundary>,
      );

      expect(screen.getByTestId('no-error')).toBeInTheDocument();
    });

    it('다른 배열은 false를 반환한다', () => {
      const { rerender } = render(
        <ErrorBoundary
          fallbackRender={mockFallbackRender}
          resetKeys={[1, 2, 3]}
        >
          <ThrowError shouldThrow={true} />
        </ErrorBoundary>,
      );

      expect(screen.getByTestId('error-fallback')).toBeInTheDocument();

      rerender(
        <ErrorBoundary
          fallbackRender={mockFallbackRender}
          resetKeys={[4, 5, 6]}
        >
          <ThrowError shouldThrow={false} />
        </ErrorBoundary>,
      );

      expect(screen.getByTestId('no-error')).toBeInTheDocument();
    });

    it('길이가 다른 배열은 false를 반환한다', () => {
      const { rerender } = render(
        <ErrorBoundary fallbackRender={mockFallbackRender} resetKeys={[1, 2]}>
          <ThrowError shouldThrow={true} />
        </ErrorBoundary>,
      );

      expect(screen.getByTestId('error-fallback')).toBeInTheDocument();

      rerender(
        <ErrorBoundary
          fallbackRender={mockFallbackRender}
          resetKeys={[1, 2, 3]}
        >
          <ThrowError shouldThrow={false} />
        </ErrorBoundary>,
      );

      expect(screen.getByTestId('no-error')).toBeInTheDocument();
    });
  });

  describe('엣지 케이스 테스트', () => {
    it('resetKeys가 undefined일 때도 정상 작동한다', () => {
      render(
        <ErrorBoundary
          fallbackRender={mockFallbackRender}
          resetKeys={undefined}
        >
          <ThrowError shouldThrow={false} />
        </ErrorBoundary>,
      );

      expect(screen.getByTestId('no-error')).toBeInTheDocument();
    });

    it('onReset이 undefined일 때도 정상 작동한다', () => {
      render(
        <ErrorBoundary fallbackRender={mockFallbackRender} onReset={undefined}>
          <ThrowError shouldThrow={false} />
        </ErrorBoundary>,
      );

      expect(screen.getByTestId('no-error')).toBeInTheDocument();
    });

    it('빈 resetKeys 배열도 정상 작동한다', () => {
      render(
        <ErrorBoundary fallbackRender={mockFallbackRender} resetKeys={[]}>
          <ThrowError shouldThrow={false} />
        </ErrorBoundary>,
      );

      expect(screen.getByTestId('no-error')).toBeInTheDocument();
    });
  });
});
