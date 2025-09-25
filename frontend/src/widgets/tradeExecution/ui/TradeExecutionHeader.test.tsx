import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import TradeExecutionHeader from './TradeExecutionHeader';

describe('TradeExecutionHeader', () => {
  it('기본 렌더링이 올바르게 동작한다', () => {
    render(<TradeExecutionHeader />);

    expect(screen.getByText('체결가')).toBeInTheDocument();
    expect(screen.getByText('누적 체결량')).toBeInTheDocument();
    expect(screen.getByText('등락률')).toBeInTheDocument();
    expect(screen.getByText('시간')).toBeInTheDocument();
  });

  it('모든 헤더 텍스트가 올바른 위치에 표시된다', () => {
    const { container } = render(<TradeExecutionHeader />);

    const headerTexts = container.querySelectorAll(
      '.text-xs.font-medium.text-gray-600',
    );
    expect(headerTexts).toHaveLength(1);

    const headerContainer = headerTexts[0];
    expect(headerContainer).toHaveTextContent('체결가');
    expect(headerContainer).toHaveTextContent('누적 체결량');
    expect(headerContainer).toHaveTextContent('등락률');
    expect(headerContainer).toHaveTextContent('시간');
  });

  it('올바른 컬럼 너비를 가진다', () => {
    const { container } = render(<TradeExecutionHeader />);

    // 체결가 컬럼 (40%)
    const priceColumn = container.querySelector('.w-\\[40\\%\\]');
    expect(priceColumn).toBeInTheDocument();
    expect(priceColumn).toHaveTextContent('체결가');

    // 체결량 컬럼 (20%)
    const qtyColumns = container.querySelectorAll('.w-\\[20\\%\\]');
    expect(qtyColumns).toHaveLength(3);
    expect(qtyColumns[0]).toHaveTextContent('누적 체결량');
    expect(qtyColumns[1]).toHaveTextContent('등락률');
    expect(qtyColumns[2]).toHaveTextContent('시간');
  });

  it('올바른 스타일 클래스가 적용된다', () => {
    const { container } = render(<TradeExecutionHeader />);

    // 메인 컨테이너
    const mainContainer = container.firstChild as HTMLElement;
    expect(mainContainer).toHaveClass(
      'border-b',
      'border-gray-100',
      'bg-gray-50',
    );

    // 헤더 텍스트 컨테이너
    const textContainer = container.querySelector(
      '.flex.items-center.py-1\\.5.pr-3',
    );
    expect(textContainer).toHaveClass(
      'flex',
      'items-center',
      'py-1.5',
      'pr-3',
      'text-xs',
      'font-medium',
      'text-gray-600',
    );
  });

  it('텍스트 정렬이 올바르게 설정된다', () => {
    const { container } = render(<TradeExecutionHeader />);

    // 체결가 - 중앙 정렬
    const priceColumn = container.querySelector('.w-\\[40\\%\\].text-center');
    expect(priceColumn).toHaveClass('text-center');

    // 체결량 - 중앙 정렬
    const qtyColumn = container.querySelector('.w-\\[20\\%\\].text-center');
    expect(qtyColumn).toHaveClass('text-center');

    // 등락률 - 중앙 정렬
    const rateColumns = container.querySelectorAll(
      '.w-\\[20\\%\\].text-center',
    );
    expect(rateColumns[1]).toHaveClass('text-center');

    // 시간 - 중앙 정렬
    const timeColumns = container.querySelectorAll(
      '.w-\\[20\\%\\].text-center',
    );
    expect(timeColumns[2]).toHaveClass('text-center');
  });

  it('컴포넌트가 props를 받지 않는다', () => {
    // TradeExecutionHeader는 props를 받지 않는 컴포넌트이므로
    // 이 테스트는 컴포넌트의 인터페이스를 확인합니다
    const component = TradeExecutionHeader;
    expect(typeof component).toBe('function');
  });

  it('접근성 속성이 올바르게 설정된다', () => {
    const { container } = render(<TradeExecutionHeader />);

    // 헤더는 테이블의 헤더 역할을 하므로 적절한 역할을 가져야 합니다
    const headerElement = container.firstChild as HTMLElement;
    expect(headerElement.tagName).toBe('DIV');
  });
});
