import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import StockDetailHeader from './StockDetailHeader';

describe('StockDetailHeader', () => {
  it('기본 렌더링이 올바르게 동작한다', () => {
    render(
      <StockDetailHeader>
        <div data-testid="test-child">Test Content</div>
      </StockDetailHeader>,
    );

    expect(screen.getByTestId('test-child')).toBeInTheDocument();
  });

  it('올바른 스타일 클래스가 적용된다', () => {
    const { container } = render(
      <StockDetailHeader>
        <div>Test Content</div>
      </StockDetailHeader>,
    );

    const headerElement = container.firstChild as HTMLElement;
    expect(headerElement).toHaveClass(
      'flex-shrink-0',
      'px-6',
      'py-4',
    );
  });

  it('커스텀 클래스명이 적용된다', () => {
    const customClassName = 'custom-header-class';
    const { container } = render(
      <StockDetailHeader className={customClassName}>
        <div>Test Content</div>
      </StockDetailHeader>,
    );

    const headerElement = container.firstChild as HTMLElement;
    expect(headerElement).toHaveClass(customClassName);
  });

  it('여러 자식 요소를 올바르게 렌더링한다', () => {
    render(
      <StockDetailHeader>
        <div data-testid="child-1">Child 1</div>
        <div data-testid="child-2">Child 2</div>
        <div data-testid="child-3">Child 3</div>
      </StockDetailHeader>,
    );

    expect(screen.getByTestId('child-1')).toBeInTheDocument();
    expect(screen.getByTestId('child-2')).toBeInTheDocument();
    expect(screen.getByTestId('child-3')).toBeInTheDocument();
  });

  it('기본 클래스명이 빈 문자열일 때도 정상 동작한다', () => {
    const { container } = render(
      <StockDetailHeader className="">
        <div>Test Content</div>
      </StockDetailHeader>,
    );

    const headerElement = container.firstChild as HTMLElement;
    expect(headerElement).toHaveClass(
      'flex-shrink-0',
      'px-6',
      'py-4',
    );
  });

  it('복잡한 자식 구조를 올바르게 렌더링한다', () => {
    render(
      <StockDetailHeader>
        <div className="flex items-center justify-between">
          <div>
            <h1>Stock Name</h1>
            <p>Stock Code</p>
          </div>
          <div>
            <button>Action Button</button>
          </div>
        </div>
      </StockDetailHeader>,
    );

    expect(screen.getByText('Stock Name')).toBeInTheDocument();
    expect(screen.getByText('Stock Code')).toBeInTheDocument();
    expect(screen.getByText('Action Button')).toBeInTheDocument();
  });

  it('div 태그로 렌더링된다', () => {
    const { container } = render(
      <StockDetailHeader>
        <div>Test Content</div>
      </StockDetailHeader>,
    );

    const headerElement = container.firstChild as HTMLElement;
    expect(headerElement.tagName).toBe('DIV');
  });

  it('flex-shrink-0이 올바르게 적용된다', () => {
    const { container } = render(
      <StockDetailHeader>
        <div>Test Content</div>
      </StockDetailHeader>,
    );

    const headerElement = container.firstChild as HTMLElement;
    expect(headerElement).toHaveClass('flex-shrink-0');
  });

  it('스타일이 올바르게 조합된다', () => {
    const customClassName = 'custom-class';
    const { container } = render(
      <StockDetailHeader className={customClassName}>
        <div>Test Content</div>
      </StockDetailHeader>,
    );

    const headerElement = container.firstChild as HTMLElement;
    expect(headerElement).toHaveClass(
      'flex-shrink-0',
      'px-6',
      'py-4',
      customClassName,
    );
  });
});
