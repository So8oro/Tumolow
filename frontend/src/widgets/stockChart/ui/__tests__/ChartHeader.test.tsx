import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ChartHeader } from '../ChartHeader';

describe('ChartHeader', () => {
  const defaultProps = {
    title: '차트',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('제목을 올바르게 렌더링해야 한다', () => {
    render(<ChartHeader {...defaultProps} />);

    expect(screen.getByText('차트')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('차트');
  });

  it('관심 버튼을 렌더링해야 한다', () => {
    render(<ChartHeader {...defaultProps} />);

    expect(screen.getByText('관심')).toBeInTheDocument();
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  it('관심 버튼 클릭 시 onFavoriteClick을 호출해야 한다', () => {
    const onFavoriteClick = jest.fn();
    render(<ChartHeader {...defaultProps} onFavoriteClick={onFavoriteClick} />);

    fireEvent.click(screen.getByText('관심'));

    expect(onFavoriteClick).toHaveBeenCalledTimes(1);
  });

  it('onFavoriteClick이 없을 때도 에러 없이 렌더링되어야 한다', () => {
    render(<ChartHeader {...defaultProps} />);

    expect(screen.getByText('관심')).toBeInTheDocument();

    // 클릭해도 에러가 발생하지 않아야 함
    expect(() => {
      fireEvent.click(screen.getByText('관심'));
    }).not.toThrow();
  });

  it('커스텀 className을 적용해야 한다', () => {
    const customClass = 'custom-header';
    render(<ChartHeader {...defaultProps} className={customClass} />);

    const header = screen.getByText('차트').closest('div')?.parentElement;
    expect(header).toHaveClass(customClass);
  });

  it('Heart 아이콘이 있어야 한다', () => {
    render(<ChartHeader {...defaultProps} />);

    // Heart 아이콘의 SVG 요소를 찾기
    const heartIcon = screen.getByText('관심').querySelector('svg');
    expect(heartIcon).toBeInTheDocument();
  });

  it('접근성을 위한 적절한 구조를 가져야 한다', () => {
    render(<ChartHeader {...defaultProps} />);

    const heading = screen.getByRole('heading', { level: 3 });
    expect(heading).toHaveTextContent('차트');

    const button = screen.getByRole('button');
    expect(button).toHaveTextContent('관심');
  });
});
