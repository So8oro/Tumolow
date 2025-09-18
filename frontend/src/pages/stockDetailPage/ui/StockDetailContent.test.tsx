import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import StockDetailContent from './StockDetailContent';

describe('StockDetailContent 컴포넌트', () => {
  describe('렌더링 테스트', () => {
    it('기본 콘텐츠 영역이 올바르게 렌더링된다', () => {
      render(
        <StockDetailContent>
          <div>콘텐츠</div>
        </StockDetailContent>
      );

      const content = screen.getByText('콘텐츠').parentElement;
      expect(content).toBeInTheDocument();
      expect(content).toHaveClass('flex', 'flex-1', 'overflow-hidden');
    });

    it('children이 올바르게 렌더링된다', () => {
      render(
        <StockDetailContent>
          <div data-testid="content-item">콘텐츠 아이템</div>
        </StockDetailContent>
      );

      expect(screen.getByTestId('content-item')).toBeInTheDocument();
      expect(screen.getByText('콘텐츠 아이템')).toBeInTheDocument();
    });

    it('여러 children이 올바르게 렌더링된다', () => {
      render(
        <StockDetailContent>
          <div data-testid="chart">차트</div>
          <div data-testid="orderbook">호가창</div>
        </StockDetailContent>
      );

      expect(screen.getByTestId('chart')).toBeInTheDocument();
      expect(screen.getByTestId('orderbook')).toBeInTheDocument();
    });
  });

  describe('스타일링 테스트', () => {
    it('기본 className이 적용된다', () => {
      render(
        <StockDetailContent>
          <div>테스트</div>
        </StockDetailContent>
      );

      const content = screen.getByText('테스트').parentElement;
      expect(content).toHaveClass('flex', 'flex-1', 'overflow-hidden');
    });

    it('추가 className이 적용된다', () => {
      render(
        <StockDetailContent className="custom-content">
          <div>테스트</div>
        </StockDetailContent>
      );

      const content = screen.getByText('테스트').parentElement;
      expect(content).toHaveClass('flex', 'flex-1', 'overflow-hidden', 'custom-content');
    });

    it('flex 레이아웃이 적용된다', () => {
      render(
        <StockDetailContent>
          <div>테스트</div>
        </StockDetailContent>
      );

      const content = screen.getByText('테스트').parentElement;
      expect(content).toHaveClass('flex');
    });

    it('flex-1이 적용되어 남은 공간을 차지한다', () => {
      render(
        <StockDetailContent>
          <div>테스트</div>
        </StockDetailContent>
      );

      const content = screen.getByText('테스트').parentElement;
      expect(content).toHaveClass('flex-1');
    });

    it('overflow-hidden이 적용된다', () => {
      render(
        <StockDetailContent>
          <div>테스트</div>
        </StockDetailContent>
      );

      const content = screen.getByText('테스트').parentElement;
      expect(content).toHaveClass('overflow-hidden');
    });
  });

  describe('레이아웃 테스트', () => {
    it('부모 컨테이너에서 flex-1이 적용된다', () => {
      render(
        <div className="flex flex-col h-screen">
          <div className="h-16">헤더</div>
          <StockDetailContent>
            <div>콘텐츠</div>
          </StockDetailContent>
        </div>
      );

      const content = screen.getByText('콘텐츠').parentElement;
      expect(content).toHaveClass('flex-1');
    });

    it('자식 요소들이 가로로 배치된다', () => {
      render(
        <StockDetailContent>
          <div data-testid="left">왼쪽</div>
          <div data-testid="right">오른쪽</div>
        </StockDetailContent>
      );

      const content = screen.getByTestId('left').parentElement;
      expect(content).toHaveClass('flex');
      
      // 자식 요소들이 가로로 배치되는지 확인
      const leftElement = screen.getByTestId('left');
      const rightElement = screen.getByTestId('right');
      expect(leftElement.nextSibling).toBe(rightElement);
    });
  });
});
