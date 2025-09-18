import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import StockDetailHeader from './StockDetailHeader';

describe('StockDetailHeader 컴포넌트', () => {
  describe('렌더링 테스트', () => {
    it('기본 헤더가 올바르게 렌더링된다', () => {
      render(
        <StockDetailHeader>
          <div>헤더 콘텐츠</div>
        </StockDetailHeader>,
      );

      const header = screen.getByText('헤더 콘텐츠').parentElement;
      expect(header).toBeInTheDocument();
      expect(header).toHaveClass('flex-shrink-0', 'p-4');
    });

    it('children이 올바르게 렌더링된다', () => {
      render(
        <StockDetailHeader>
          <div data-testid="header-content">메타데이터</div>
        </StockDetailHeader>,
      );

      expect(screen.getByTestId('header-content')).toBeInTheDocument();
      expect(screen.getByText('메타데이터')).toBeInTheDocument();
    });

    it('여러 children이 올바르게 렌더링된다', () => {
      render(
        <StockDetailHeader>
          <div data-testid="title">제목</div>
          <div data-testid="subtitle">부제목</div>
          <div data-testid="actions">액션 버튼들</div>
        </StockDetailHeader>,
      );

      expect(screen.getByTestId('title')).toBeInTheDocument();
      expect(screen.getByTestId('subtitle')).toBeInTheDocument();
      expect(screen.getByTestId('actions')).toBeInTheDocument();
    });
  });

  describe('스타일링 테스트', () => {
    it('기본 className이 적용된다', () => {
      render(
        <StockDetailHeader>
          <div>테스트</div>
        </StockDetailHeader>,
      );

      const header = screen.getByText('테스트').parentElement;
      expect(header).toHaveClass('flex-shrink-0', 'p-4');
    });

    it('추가 className이 적용된다', () => {
      render(
        <StockDetailHeader className="custom-header">
          <div>테스트</div>
        </StockDetailHeader>,
      );

      const header = screen.getByText('테스트').parentElement;
      expect(header).toHaveClass('flex-shrink-0', 'p-4', 'custom-header');
    });

    it('flex-shrink-0 클래스가 적용되어 크기가 고정된다', () => {
      render(
        <StockDetailHeader>
          <div>테스트</div>
        </StockDetailHeader>,
      );

      const header = screen.getByText('테스트').parentElement;
      expect(header).toHaveClass('flex-shrink-0');
    });
  });

  describe('레이아웃 테스트', () => {
    it('부모 컨테이너에서 flex-shrink-0이 적용된다', () => {
      render(
        <div className="flex flex-col">
          <StockDetailHeader>
            <div>헤더</div>
          </StockDetailHeader>
          <div className="flex-1">콘텐츠</div>
        </div>,
      );

      const header = screen.getByText('헤더').parentElement;
      expect(header).toHaveClass('flex-shrink-0');
    });
  });
});
