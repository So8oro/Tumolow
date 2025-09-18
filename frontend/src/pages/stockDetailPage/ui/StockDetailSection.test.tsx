import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import StockDetailSection from './StockDetailSection';

describe('StockDetailSection 컴포넌트', () => {
  describe('렌더링 테스트', () => {
    it('기본 섹션이 올바르게 렌더링된다', () => {
      render(
        <StockDetailSection>
          <div>섹션 콘텐츠</div>
        </StockDetailSection>,
      );

      const section = screen.getByText('섹션 콘텐츠').parentElement;
      expect(section).toBeInTheDocument();
      expect(section).toHaveClass('w-1/2', 'p-4', 'pt-0');
    });

    it('children이 올바르게 렌더링된다', () => {
      render(
        <StockDetailSection>
          <div data-testid="section-content">섹션 아이템</div>
        </StockDetailSection>,
      );

      expect(screen.getByTestId('section-content')).toBeInTheDocument();
      expect(screen.getByText('섹션 아이템')).toBeInTheDocument();
    });
  });

  describe('width prop 테스트', () => {
    it('기본 width는 half이다', () => {
      render(
        <StockDetailSection>
          <div>테스트</div>
        </StockDetailSection>,
      );

      const section = screen.getByText('테스트').parentElement;
      expect(section).toHaveClass('w-1/2');
    });

    it('width="half"일 때 w-1/2 클래스가 적용된다', () => {
      render(
        <StockDetailSection width="half">
          <div>테스트</div>
        </StockDetailSection>,
      );

      const section = screen.getByText('테스트').parentElement;
      expect(section).toHaveClass('w-1/2');
    });

    it('width="quarter"일 때 w-1/4 클래스가 적용된다', () => {
      render(
        <StockDetailSection width="quarter">
          <div>테스트</div>
        </StockDetailSection>,
      );

      const section = screen.getByText('테스트').parentElement;
      expect(section).toHaveClass('w-1/4');
    });

    it('width="full"일 때 w-full 클래스가 적용된다', () => {
      render(
        <StockDetailSection width="full">
          <div>테스트</div>
        </StockDetailSection>,
      );

      const section = screen.getByText('테스트').parentElement;
      expect(section).toHaveClass('w-full');
    });
  });

  describe('padding prop 테스트', () => {
    it('기본 padding은 true이다', () => {
      render(
        <StockDetailSection>
          <div>테스트</div>
        </StockDetailSection>,
      );

      const section = screen.getByText('테스트').parentElement;
      expect(section).toHaveClass('p-4', 'pt-0');
    });

    it('padding=true일 때 p-4 pt-0 클래스가 적용된다', () => {
      render(
        <StockDetailSection padding={true}>
          <div>테스트</div>
        </StockDetailSection>,
      );

      const section = screen.getByText('테스트').parentElement;
      expect(section).toHaveClass('p-4', 'pt-0');
    });

    it('padding=false일 때 패딩 클래스가 적용되지 않는다', () => {
      render(
        <StockDetailSection padding={false}>
          <div>테스트</div>
        </StockDetailSection>,
      );

      const section = screen.getByText('테스트').parentElement;
      expect(section).not.toHaveClass('p-4', 'pt-0');
    });
  });

  describe('className prop 테스트', () => {
    it('추가 className이 적용된다', () => {
      render(
        <StockDetailSection className="custom-section">
          <div>테스트</div>
        </StockDetailSection>,
      );

      const section = screen.getByText('테스트').parentElement;
      expect(section).toHaveClass('w-1/2', 'p-4', 'pt-0', 'custom-section');
    });

    it('여러 className이 적용된다', () => {
      render(
        <StockDetailSection className="custom-section another-class">
          <div>테스트</div>
        </StockDetailSection>,
      );

      const section = screen.getByText('테스트').parentElement;
      expect(section).toHaveClass(
        'w-1/2',
        'p-4',
        'pt-0',
        'custom-section',
        'another-class',
      );
    });
  });

  describe('조합 테스트', () => {
    it('quarter width와 padding=false가 함께 적용된다', () => {
      render(
        <StockDetailSection width="quarter" padding={false}>
          <div>테스트</div>
        </StockDetailSection>,
      );

      const section = screen.getByText('테스트').parentElement;
      expect(section).toHaveClass('w-1/4');
      expect(section).not.toHaveClass('p-4', 'pt-0');
    });

    it('full width와 custom className이 함께 적용된다', () => {
      render(
        <StockDetailSection width="full" className="custom-full">
          <div>테스트</div>
        </StockDetailSection>,
      );

      const section = screen.getByText('테스트').parentElement;
      expect(section).toHaveClass('w-full', 'p-4', 'pt-0', 'custom-full');
    });

    it('모든 props가 함께 적용된다', () => {
      render(
        <StockDetailSection
          width="quarter"
          padding={false}
          className="custom-class"
        >
          <div>테스트</div>
        </StockDetailSection>,
      );

      const section = screen.getByText('테스트').parentElement;
      expect(section).toHaveClass('w-1/4', 'custom-class');
      expect(section).not.toHaveClass('p-4', 'pt-0');
    });
  });
});
