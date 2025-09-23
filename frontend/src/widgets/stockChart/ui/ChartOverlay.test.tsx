import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ChartOverlay } from './ChartOverlay';

describe('ChartOverlay', () => {
  const mockOnClose = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('isVisible이 false일 때 렌더링되지 않는다', () => {
    render(<ChartOverlay isVisible={false} onClose={mockOnClose} />);

    expect(
      screen.queryByText('실시간 차트 서비스 안내'),
    ).not.toBeInTheDocument();
  });

  test('isVisible이 true일 때 오버레이가 렌더링된다', () => {
    render(<ChartOverlay isVisible={true} onClose={mockOnClose} />);

    expect(screen.getByText('실시간 차트 서비스 안내')).toBeInTheDocument();
    expect(screen.getByText(/API 유량 제한으로 인해/)).toBeInTheDocument();
    expect(screen.getByText('양해부탁드립니다')).toBeInTheDocument();
    expect(
      screen.getByText('현재 정적 차트 데이터로 표시됩니다'),
    ).toBeInTheDocument();
  });

  test('X 버튼을 클릭하면 onClose가 호출된다', () => {
    render(<ChartOverlay isVisible={true} onClose={mockOnClose} />);

    const closeButton = screen.getByLabelText('닫기');
    fireEvent.click(closeButton);

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  test('X 버튼에 올바른 스타일이 적용된다', () => {
    render(<ChartOverlay isVisible={true} onClose={mockOnClose} />);

    const closeButton = screen.getByLabelText('닫기');
    expect(closeButton).toHaveClass(
      'absolute',
      'top-2',
      'right-2',
      'p-1',
      'text-gray-400',
    );
  });

  test('오버레이에 올바른 스타일이 적용된다', () => {
    const { container } = render(
      <ChartOverlay isVisible={true} onClose={mockOnClose} />,
    );

    const overlay = container.firstChild as HTMLElement;
    expect(overlay).toHaveClass(
      'absolute',
      'inset-0',
      'z-10',
      'flex',
      'items-center',
      'justify-center',
    );
  });

  test('커스텀 className이 적용된다', () => {
    const customClassName = 'custom-overlay';
    const { container } = render(
      <ChartOverlay
        isVisible={true}
        onClose={mockOnClose}
        className={customClassName}
      />,
    );

    const overlay = container.firstChild as HTMLElement;
    expect(overlay).toHaveClass(customClassName);
  });

  test('경고 아이콘이 렌더링된다', () => {
    render(<ChartOverlay isVisible={true} onClose={mockOnClose} />);

    // SVG 아이콘은 aria-hidden="true"로 설정되어 있어 role="img"로 찾을 수 없음
    // 대신 SVG 요소가 존재하는지 확인
    const svgIcon = document.querySelector('svg');
    expect(svgIcon).toBeInTheDocument();
  });

  test('오버레이 메시지 박스에 올바른 스타일이 적용된다', () => {
    render(<ChartOverlay isVisible={true} onClose={mockOnClose} />);

    const messageBox = screen
      .getByText('실시간 차트 서비스 안내')
      .closest('div')?.parentElement;
    expect(messageBox).toHaveClass(
      'relative',
      'max-w-sm',
      'rounded-lg',
      'border',
      'border-gray-200',
    );
  });
});
