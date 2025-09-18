import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import StockDetailLayout from './StockDetailLayout';

describe('StockDetailLayout 컴포넌트', () => {
  describe('렌더링 테스트', () => {
    it('기본 레이아웃이 올바르게 렌더링된다', () => {
      render(
        <StockDetailLayout>
          <div>테스트 콘텐츠</div>
        </StockDetailLayout>
      );

      const main = screen.getByRole('main');
      expect(main).toBeInTheDocument();
      expect(main).toHaveAttribute('aria-label', '주식 상세 페이지');
      expect(main).toHaveClass('flex', 'flex-col', 'bg-gray-100', 'pb-4');
      expect(main).toHaveStyle({ height: 'calc(100vh - 64px)' });
    });

    it('children이 올바르게 렌더링된다', () => {
      render(
        <StockDetailLayout>
          <div data-testid="test-content">테스트 콘텐츠</div>
        </StockDetailLayout>
      );

      expect(screen.getByTestId('test-content')).toBeInTheDocument();
      expect(screen.getByText('테스트 콘텐츠')).toBeInTheDocument();
    });

    it('여러 children이 올바르게 렌더링된다', () => {
      render(
        <StockDetailLayout>
          <div data-testid="header">헤더</div>
          <div data-testid="content">콘텐츠</div>
          <div data-testid="footer">푸터</div>
        </StockDetailLayout>
      );

      expect(screen.getByTestId('header')).toBeInTheDocument();
      expect(screen.getByTestId('content')).toBeInTheDocument();
      expect(screen.getByTestId('footer')).toBeInTheDocument();
    });
  });

  describe('스타일링 테스트', () => {
    it('기본 className이 적용된다', () => {
      render(
        <StockDetailLayout>
          <div>테스트</div>
        </StockDetailLayout>
      );

      const main = screen.getByRole('main');
      expect(main).toHaveClass('flex', 'flex-col', 'bg-gray-100', 'pb-4');
    });

    it('추가 className이 적용된다', () => {
      render(
        <StockDetailLayout className="custom-class">
          <div>테스트</div>
        </StockDetailLayout>
      );

      const main = screen.getByRole('main');
      expect(main).toHaveClass('flex', 'flex-col', 'bg-gray-100', 'pb-4', 'custom-class');
    });

    it('높이가 올바르게 설정된다', () => {
      render(
        <StockDetailLayout>
          <div>테스트</div>
        </StockDetailLayout>
      );

      const main = screen.getByRole('main');
      expect(main).toHaveStyle({ height: 'calc(100vh - 64px)' });
    });
  });

  describe('접근성 테스트', () => {
    it('올바른 aria-label이 설정된다', () => {
      render(
        <StockDetailLayout>
          <div>테스트</div>
        </StockDetailLayout>
      );

      const main = screen.getByRole('main');
      expect(main).toHaveAttribute('aria-label', '주식 상세 페이지');
    });

    it('main 요소가 올바르게 렌더링된다', () => {
      render(
        <StockDetailLayout>
          <div>테스트</div>
        </StockDetailLayout>
      );

      const main = screen.getByRole('main');
      expect(main.tagName).toBe('MAIN');
    });
  });
});
