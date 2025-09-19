import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import StockDetailLayout from './StockDetailLayout';

describe('StockDetailLayout', () => {
  it('기본 렌더링이 올바르게 동작한다', () => {
    render(
      <StockDetailLayout>
        <div data-testid="test-child">Test Content</div>
      </StockDetailLayout>,
    );

    expect(screen.getByTestId('test-child')).toBeInTheDocument();
    expect(screen.getByLabelText('주식 상세 페이지')).toBeInTheDocument();
  });

  it('올바른 스타일 클래스가 적용된다', () => {
    const { container } = render(
      <StockDetailLayout>
        <div>Test Content</div>
      </StockDetailLayout>,
    );

    const mainElement = container.firstChild as HTMLElement;
    expect(mainElement).toHaveClass(
      'flex',
      'h-screen',
      'flex-col',
      'bg-gray-50',
      'pr-[512px]',
    );
  });

  it('올바른 인라인 스타일이 적용된다', () => {
    const { container } = render(
      <StockDetailLayout>
        <div>Test Content</div>
      </StockDetailLayout>,
    );

    const mainElement = container.firstChild as HTMLElement;
    expect(mainElement).toHaveStyle({ height: 'calc(100vh - 64px)' });
  });

  it('커스텀 클래스명이 적용된다', () => {
    const customClassName = 'custom-layout-class';
    const { container } = render(
      <StockDetailLayout className={customClassName}>
        <div>Test Content</div>
      </StockDetailLayout>,
    );

    const mainElement = container.firstChild as HTMLElement;
    expect(mainElement).toHaveClass(customClassName);
  });

  it('여러 자식 요소를 올바르게 렌더링한다', () => {
    render(
      <StockDetailLayout>
        <div data-testid="child-1">Child 1</div>
        <div data-testid="child-2">Child 2</div>
        <div data-testid="child-3">Child 3</div>
      </StockDetailLayout>,
    );

    expect(screen.getByTestId('child-1')).toBeInTheDocument();
    expect(screen.getByTestId('child-2')).toBeInTheDocument();
    expect(screen.getByTestId('child-3')).toBeInTheDocument();
  });

  it('접근성 속성이 올바르게 설정된다', () => {
    render(
      <StockDetailLayout>
        <div>Test Content</div>
      </StockDetailLayout>,
    );

    const mainElement = screen.getByLabelText('주식 상세 페이지');
    expect(mainElement).toHaveAttribute('aria-label', '주식 상세 페이지');
  });

  it('main 태그로 렌더링된다', () => {
    const { container } = render(
      <StockDetailLayout>
        <div>Test Content</div>
      </StockDetailLayout>,
    );

    const mainElement = container.firstChild as HTMLElement;
    expect(mainElement.tagName).toBe('MAIN');
  });

  it('기본 클래스명이 빈 문자열일 때도 정상 동작한다', () => {
    const { container } = render(
      <StockDetailLayout className="">
        <div>Test Content</div>
      </StockDetailLayout>,
    );

    const mainElement = container.firstChild as HTMLElement;
    expect(mainElement).toHaveClass(
      'flex',
      'h-screen',
      'flex-col',
      'bg-gray-50',
      'pr-[512px]',
    );
  });

  it('복잡한 자식 구조를 올바르게 렌더링한다', () => {
    render(
      <StockDetailLayout>
        <header>
          <h1>Header</h1>
        </header>
        <main>
          <section>
            <h2>Section</h2>
            <p>Content</p>
          </section>
        </main>
      </StockDetailLayout>,
    );

    expect(screen.getByText('Header')).toBeInTheDocument();
    expect(screen.getByText('Section')).toBeInTheDocument();
    expect(screen.getByText('Content')).toBeInTheDocument();
  });
});
