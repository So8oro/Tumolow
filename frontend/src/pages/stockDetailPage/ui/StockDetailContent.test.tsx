import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import StockDetailContent from './StockDetailContent';

describe('StockDetailContent', () => {
  it('기본 렌더링이 올바르게 동작한다', () => {
    render(
      <StockDetailContent>
        <div data-testid="test-child">Test Content</div>
      </StockDetailContent>,
    );

    expect(screen.getByTestId('test-child')).toBeInTheDocument();
  });

  it('올바른 스타일 클래스가 적용된다', () => {
    const { container } = render(
      <StockDetailContent>
        <div>Test Content</div>
      </StockDetailContent>,
    );

    const contentElement = container.firstChild as HTMLElement;
    expect(contentElement).toHaveClass(
      'flex',
      'flex-1',
      'gap-6',
      'overflow-hidden',
      'px-6',
      'pt-0',
      'pb-6',
    );
  });

  it('커스텀 클래스명이 적용된다', () => {
    const customClassName = 'custom-content-class';
    const { container } = render(
      <StockDetailContent className={customClassName}>
        <div>Test Content</div>
      </StockDetailContent>,
    );

    const contentElement = container.firstChild as HTMLElement;
    expect(contentElement).toHaveClass(customClassName);
  });

  it('여러 자식 요소를 올바르게 렌더링한다', () => {
    render(
      <StockDetailContent>
        <div data-testid="child-1">Child 1</div>
        <div data-testid="child-2">Child 2</div>
        <div data-testid="child-3">Child 3</div>
      </StockDetailContent>,
    );

    expect(screen.getByTestId('child-1')).toBeInTheDocument();
    expect(screen.getByTestId('child-2')).toBeInTheDocument();
    expect(screen.getByTestId('child-3')).toBeInTheDocument();
  });

  it('기본 클래스명이 빈 문자열일 때도 정상 동작한다', () => {
    const { container } = render(
      <StockDetailContent className="">
        <div>Test Content</div>
      </StockDetailContent>,
    );

    const contentElement = container.firstChild as HTMLElement;
    expect(contentElement).toHaveClass(
      'flex',
      'flex-1',
      'gap-6',
      'overflow-hidden',
      'px-6',
      'pt-0',
      'pb-6',
    );
  });

  it('복잡한 자식 구조를 올바르게 렌더링한다', () => {
    render(
      <StockDetailContent>
        <section>
          <h2>Chart Section</h2>
          <div>Chart Content</div>
        </section>
        <aside>
          <h3>Order Book</h3>
          <div>Order Book Content</div>
        </aside>
      </StockDetailContent>,
    );

    expect(screen.getByText('Chart Section')).toBeInTheDocument();
    expect(screen.getByText('Chart Content')).toBeInTheDocument();
    expect(screen.getByText('Order Book')).toBeInTheDocument();
    expect(screen.getByText('Order Book Content')).toBeInTheDocument();
  });

  it('div 태그로 렌더링된다', () => {
    const { container } = render(
      <StockDetailContent>
        <div>Test Content</div>
      </StockDetailContent>,
    );

    const contentElement = container.firstChild as HTMLElement;
    expect(contentElement.tagName).toBe('DIV');
  });

  it('flex 컨테이너로 동작한다', () => {
    const { container } = render(
      <StockDetailContent>
        <div style={{ width: '100px' }}>Fixed Width</div>
        <div style={{ flex: 1 }}>Flexible Width</div>
      </StockDetailContent>,
    );

    const contentElement = container.firstChild as HTMLElement;
    expect(contentElement).toHaveClass('flex');
  });

  it('gap이 올바르게 적용된다', () => {
    const { container } = render(
      <StockDetailContent>
        <div>Child 1</div>
        <div>Child 2</div>
      </StockDetailContent>,
    );

    const contentElement = container.firstChild as HTMLElement;
    expect(contentElement).toHaveClass('gap-6');
  });

  it('overflow가 올바르게 설정된다', () => {
    const { container } = render(
      <StockDetailContent>
        <div>Test Content</div>
      </StockDetailContent>,
    );

    const contentElement = container.firstChild as HTMLElement;
    expect(contentElement).toHaveClass('overflow-hidden');
  });
});
