import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import StockDetailSection from './StockDetailSection';

describe('StockDetailSection', () => {
  it('기본 렌더링이 올바르게 동작한다', () => {
    render(
      <StockDetailSection>
        <div data-testid="test-child">Test Content</div>
      </StockDetailSection>,
    );

    expect(screen.getByTestId('test-child')).toBeInTheDocument();
  });

  it('기본 너비(half)가 올바르게 적용된다', () => {
    const { container } = render(
      <StockDetailSection>
        <div>Test Content</div>
      </StockDetailSection>,
    );

    const sectionElement = container.firstChild as HTMLElement;
    expect(sectionElement).toHaveClass('flex-1', 'min-w-[33.333%]');
  });

  it('quarter 너비가 올바르게 적용된다', () => {
    const { container } = render(
      <StockDetailSection width="quarter">
        <div>Test Content</div>
      </StockDetailSection>,
    );

    const sectionElement = container.firstChild as HTMLElement;
    expect(sectionElement).toHaveClass('w-80', 'flex-shrink-0');
  });

  it('full 너비가 올바르게 적용된다', () => {
    const { container } = render(
      <StockDetailSection width="full">
        <div>Test Content</div>
      </StockDetailSection>,
    );

    const sectionElement = container.firstChild as HTMLElement;
    expect(sectionElement).toHaveClass('w-full');
  });

  it('커스텀 클래스명이 적용된다', () => {
    const customClassName = 'custom-section-class';
    const { container } = render(
      <StockDetailSection className={customClassName}>
        <div>Test Content</div>
      </StockDetailSection>,
    );

    const sectionElement = container.firstChild as HTMLElement;
    expect(sectionElement).toHaveClass(customClassName);
  });

  it('padding이 true일 때 패딩 클래스가 적용된다', () => {
    const { container } = render(
      <StockDetailSection padding={true}>
        <div>Test Content</div>
      </StockDetailSection>,
    );

    const sectionElement = container.firstChild as HTMLElement;
    expect(sectionElement).toHaveClass('p-0');
  });

  it('padding이 false일 때 패딩 클래스가 적용되지 않는다', () => {
    const { container } = render(
      <StockDetailSection padding={false}>
        <div>Test Content</div>
      </StockDetailSection>,
    );

    const sectionElement = container.firstChild as HTMLElement;
    expect(sectionElement).not.toHaveClass('p-0');
  });

  it('testId가 올바르게 설정된다', () => {
    const testId = 'test-section';
    render(
      <StockDetailSection testId={testId}>
        <div>Test Content</div>
      </StockDetailSection>,
    );

    expect(screen.getByTestId(testId)).toBeInTheDocument();
  });

  it('기본 스타일 클래스들이 모두 적용된다', () => {
    const { container } = render(
      <StockDetailSection>
        <div>Test Content</div>
      </StockDetailSection>,
    );

    const sectionElement = container.firstChild as HTMLElement;
    expect(sectionElement).toHaveClass(
      'flex-1',
      'min-w-[33.333%]',
      'p-0',
      'h-full',
      'overflow-hidden',
    );
  });

  it('quarter 너비일 때 올바른 스타일이 적용된다', () => {
    const { container } = render(
      <StockDetailSection width="quarter" padding={false}>
        <div>Test Content</div>
      </StockDetailSection>,
    );

    const sectionElement = container.firstChild as HTMLElement;
    expect(sectionElement).toHaveClass(
      'w-80',
      'flex-shrink-0',
      'h-full',
      'overflow-hidden',
    );
    expect(sectionElement).not.toHaveClass('p-0');
  });

  it('full 너비일 때 올바른 스타일이 적용된다', () => {
    const { container } = render(
      <StockDetailSection width="full">
        <div>Test Content</div>
      </StockDetailSection>,
    );

    const sectionElement = container.firstChild as HTMLElement;
    expect(sectionElement).toHaveClass(
      'w-full',
      'p-0',
      'h-full',
      'overflow-hidden',
    );
  });

  it('여러 자식 요소를 올바르게 렌더링한다', () => {
    render(
      <StockDetailSection>
        <div data-testid="child-1">Child 1</div>
        <div data-testid="child-2">Child 2</div>
        <div data-testid="child-3">Child 3</div>
      </StockDetailSection>,
    );

    expect(screen.getByTestId('child-1')).toBeInTheDocument();
    expect(screen.getByTestId('child-2')).toBeInTheDocument();
    expect(screen.getByTestId('child-3')).toBeInTheDocument();
  });

  it('복잡한 자식 구조를 올바르게 렌더링한다', () => {
    render(
      <StockDetailSection>
        <header>
          <h2>Section Header</h2>
        </header>
        <main>
          <div>Main Content</div>
        </main>
        <footer>
          <div>Footer Content</div>
        </footer>
      </StockDetailSection>,
    );

    expect(screen.getByText('Section Header')).toBeInTheDocument();
    expect(screen.getByText('Main Content')).toBeInTheDocument();
    expect(screen.getByText('Footer Content')).toBeInTheDocument();
  });

  it('div 태그로 렌더링된다', () => {
    const { container } = render(
      <StockDetailSection>
        <div>Test Content</div>
      </StockDetailSection>,
    );

    const sectionElement = container.firstChild as HTMLElement;
    expect(sectionElement.tagName).toBe('DIV');
  });

  it('모든 props가 올바르게 조합된다', () => {
    const customClassName = 'custom-class';
    const testId = 'complex-section';

    const { container } = render(
      <StockDetailSection
        width="quarter"
        padding={false}
        className={customClassName}
        testId={testId}
      >
        <div>Test Content</div>
      </StockDetailSection>,
    );

    const sectionElement = container.firstChild as HTMLElement;
    expect(sectionElement).toHaveClass(
      'w-80',
      'flex-shrink-0',
      'h-full',
      'overflow-hidden',
      customClassName,
    );
    expect(sectionElement).not.toHaveClass('p-0');
    expect(screen.getByTestId(testId)).toBeInTheDocument();
  });
});
