import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import DataState from '@/shared/ui/DataState';

describe('DataState', () => {
  const mockLoadingFallback = <div data-testid="loading">로딩 중...</div>;
  const mockErrorFallback = (reset?: () => void, error?: unknown) => (
    <div data-testid="error-fallback">
      에러 발생: {String(error)}
      <button onClick={reset}>재시도</button>
    </div>
  );
  const mockChildren = <div data-testid="content">데이터 내용</div>;

  describe('렌더링 테스트', () => {
    it('로딩 중일 때 로딩 폴백이 렌더링된다', () => {
      render(
        <DataState
          isLoading={true}
          error={null}
          loadingFallback={mockLoadingFallback}
          children={mockChildren}
        />,
      );

      expect(screen.getByTestId('loading')).toBeInTheDocument();
      expect(screen.queryByTestId('content')).not.toBeInTheDocument();
    });

    it('에러가 없고 로딩이 완료되면 자식 컴포넌트가 렌더링된다', () => {
      render(
        <DataState
          isLoading={false}
          error={null}
          loadingFallback={mockLoadingFallback}
          children={mockChildren}
        />,
      );

      expect(screen.getByTestId('content')).toBeInTheDocument();
      expect(screen.queryByTestId('loading')).not.toBeInTheDocument();
    });

    it('에러가 있을 때 에러 폴백이 렌더링된다', () => {
      const mockError = new Error('테스트 에러');
      render(
        <DataState
          isLoading={false}
          error={mockError}
          loadingFallback={mockLoadingFallback}
          errorFallback={mockErrorFallback}
          children={mockChildren}
        />,
      );

      expect(screen.getByTestId('error-fallback')).toBeInTheDocument();
      expect(
        screen.getByText('에러 발생: Error: 테스트 에러'),
      ).toBeInTheDocument();
      expect(screen.queryByTestId('content')).not.toBeInTheDocument();
    });

    it('에러 폴백이 없을 때 기본 에러 메시지가 렌더링된다', () => {
      const mockError = new Error('테스트 에러');
      render(
        <DataState
          isLoading={false}
          error={mockError}
          loadingFallback={mockLoadingFallback}
          children={mockChildren}
        />,
      );

      expect(
        screen.getByText('데이터를 불러오는 중 오류가 발생했습니다.'),
      ).toBeInTheDocument();
      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.queryByTestId('content')).not.toBeInTheDocument();
    });
  });

  describe('기능 테스트', () => {
    it('에러 폴백 함수에 올바른 파라미터가 전달된다', () => {
      const mockError = new Error('테스트 에러');
      const mockReset = jest.fn();

      const errorFallback = (reset?: () => void, error?: unknown) => {
        expect(reset).toBeUndefined();
        expect(error).toBe(mockError);
        return <div data-testid="error-fallback">에러 처리됨</div>;
      };

      render(
        <DataState
          isLoading={false}
          error={mockError}
          loadingFallback={mockLoadingFallback}
          errorFallback={errorFallback}
          children={mockChildren}
        />,
      );

      expect(screen.getByTestId('error-fallback')).toBeInTheDocument();
    });

    it('로딩 상태가 우선순위를 가진다', () => {
      const mockError = new Error('테스트 에러');
      render(
        <DataState
          isLoading={true}
          error={mockError}
          loadingFallback={mockLoadingFallback}
          errorFallback={mockErrorFallback}
          children={mockChildren}
        />,
      );

      expect(screen.getByTestId('loading')).toBeInTheDocument();
      expect(screen.queryByTestId('error-fallback')).not.toBeInTheDocument();
      expect(screen.queryByTestId('content')).not.toBeInTheDocument();
    });

    it('다양한 타입의 에러가 올바르게 처리된다', () => {
      const stringError = '문자열 에러';
      render(
        <DataState
          isLoading={false}
          error={stringError}
          loadingFallback={mockLoadingFallback}
          errorFallback={mockErrorFallback}
          children={mockChildren}
        />,
      );

      expect(screen.getByText('에러 발생: 문자열 에러')).toBeInTheDocument();
    });

    it('null 에러는 정상 상태로 처리된다', () => {
      render(
        <DataState
          isLoading={false}
          error={null}
          loadingFallback={mockLoadingFallback}
          children={mockChildren}
        />,
      );

      expect(screen.getByTestId('content')).toBeInTheDocument();
    });

    it('undefined 에러는 정상 상태로 처리된다', () => {
      render(
        <DataState
          isLoading={false}
          error={undefined}
          loadingFallback={mockLoadingFallback}
          children={mockChildren}
        />,
      );

      expect(screen.getByTestId('content')).toBeInTheDocument();
    });
  });

  describe('스타일링 테스트', () => {
    it('기본 에러 메시지에 올바른 스타일이 적용된다', () => {
      const mockError = new Error('테스트 에러');
      const { container } = render(
        <DataState
          isLoading={false}
          error={mockError}
          loadingFallback={mockLoadingFallback}
          children={mockChildren}
        />,
      );

      const errorElement = container.querySelector('.bg-red-50');
      expect(errorElement).toBeInTheDocument();
      expect(errorElement).toHaveClass('border-red-200', 'text-red-700');
    });

    it('기본 에러 메시지가 role="alert"을 가진다', () => {
      const mockError = new Error('테스트 에러');
      render(
        <DataState
          isLoading={false}
          error={mockError}
          loadingFallback={mockLoadingFallback}
          children={mockChildren}
        />,
      );

      expect(screen.getByRole('alert')).toBeInTheDocument();
    });
  });

  describe('엣지 케이스 테스트', () => {
    it('복잡한 객체 에러가 올바르게 처리된다', () => {
      const complexError = { message: '복잡한 에러', code: 500 };
      render(
        <DataState
          isLoading={false}
          error={complexError}
          loadingFallback={mockLoadingFallback}
          errorFallback={mockErrorFallback}
          children={mockChildren}
        />,
      );

      expect(
        screen.getByText('에러 발생: [object Object]'),
      ).toBeInTheDocument();
    });

    it('숫자 에러가 올바르게 처리된다', () => {
      const numberError = 404;
      render(
        <DataState
          isLoading={false}
          error={numberError}
          loadingFallback={mockLoadingFallback}
          errorFallback={mockErrorFallback}
          children={mockChildren}
        />,
      );

      expect(screen.getByText('에러 발생: 404')).toBeInTheDocument();
    });

    it('빈 문자열 에러가 올바르게 처리된다', () => {
      render(
        <DataState
          isLoading={false}
          error=""
          loadingFallback={mockLoadingFallback}
          errorFallback={mockErrorFallback}
          children={mockChildren}
        />,
      );

      expect(screen.getByTestId('content')).toBeInTheDocument();
    });
  });

  describe('조합 테스트', () => {
    it('모든 props가 올바르게 전달된다', () => {
      const mockError = new Error('테스트 에러');
      const customLoadingFallback = (
        <div data-testid="custom-loading">커스텀 로딩</div>
      );
      const customErrorFallback = () => (
        <div data-testid="custom-error">커스텀 에러</div>
      );
      const customChildren = (
        <div data-testid="custom-content">커스텀 내용</div>
      );

      const { rerender } = render(
        <DataState
          isLoading={true}
          error={mockError}
          loadingFallback={customLoadingFallback}
          errorFallback={customErrorFallback}
          children={customChildren}
        />,
      );

      expect(screen.getByTestId('custom-loading')).toBeInTheDocument();

      rerender(
        <DataState
          isLoading={false}
          error={mockError}
          loadingFallback={customLoadingFallback}
          errorFallback={customErrorFallback}
          children={customChildren}
        />,
      );

      expect(screen.getByTestId('custom-error')).toBeInTheDocument();

      rerender(
        <DataState
          isLoading={false}
          error={null}
          loadingFallback={customLoadingFallback}
          errorFallback={customErrorFallback}
          children={customChildren}
        />,
      );

      expect(screen.getByTestId('custom-content')).toBeInTheDocument();
    });
  });
});
