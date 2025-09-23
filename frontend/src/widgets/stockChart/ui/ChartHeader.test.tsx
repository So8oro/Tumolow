import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ChartHeader } from './ChartHeader';

describe('ChartHeader', () => {
  const mockOnInterestClick = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('기본 제목이 렌더링된다', () => {
    render(<ChartHeader />);

    expect(screen.getByText('차트')).toBeInTheDocument();
  });

  test('커스텀 제목이 렌더링된다', () => {
    const customTitle = '커스텀 차트';
    render(<ChartHeader title={customTitle} />);

    expect(screen.getByText(customTitle)).toBeInTheDocument();
  });

  test('관심 버튼이 렌더링된다', () => {
    render(<ChartHeader onInterestClick={mockOnInterestClick} />);

    expect(screen.getByText('관심')).toBeInTheDocument();
  });

  test('관심 버튼 클릭 시 onInterestClick이 호출된다', () => {
    render(<ChartHeader onInterestClick={mockOnInterestClick} />);

    const interestButton = screen.getByText('관심');
    fireEvent.click(interestButton);

    expect(mockOnInterestClick).toHaveBeenCalledTimes(1);
  });

  test('onInterestClick이 없어도 관심 버튼이 렌더링된다', () => {
    render(<ChartHeader />);

    expect(screen.getByText('관심')).toBeInTheDocument();
  });

  test('헤더에 올바른 스타일이 적용된다', () => {
    const { container } = render(<ChartHeader />);

    const header = container.firstChild as HTMLElement;
    expect(header).toHaveClass(
      'flex',
      'items-center',
      'justify-between',
      'px-4',
      'py-3',
    );
  });

  test('커스텀 className이 적용된다', () => {
    const customClassName = 'custom-header';
    const { container } = render(<ChartHeader className={customClassName} />);

    const header = container.firstChild as HTMLElement;
    expect(header).toHaveClass(customClassName);
  });

  test('제목에 올바른 스타일이 적용된다', () => {
    render(<ChartHeader title="테스트 차트" />);

    const title = screen.getByText('테스트 차트');
    expect(title).toHaveClass('text-[15px]', 'font-semibold', 'text-gray-900');
  });

  test('관심 버튼에 올바른 스타일이 적용된다', () => {
    render(<ChartHeader onInterestClick={mockOnInterestClick} />);

    const interestButton = screen.getByText('관심');
    expect(interestButton).toHaveClass(
      'flex',
      'items-center',
      'gap-1',
      'rounded-full',
      'bg-gray-100',
    );
  });

  test('Heart 아이콘이 렌더링된다', () => {
    render(<ChartHeader onInterestClick={mockOnInterestClick} />);

    // SVG 아이콘은 aria-hidden="true"로 설정되어 있어 role="img"로 찾을 수 없음
    // 대신 SVG 요소가 존재하는지 확인
    const svgIcon = document.querySelector('svg');
    expect(svgIcon).toBeInTheDocument();
  });
});
