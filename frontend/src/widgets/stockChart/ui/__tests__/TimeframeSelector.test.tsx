import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { TimeframeSelector, TimeframeOption } from '../TimeframeSelector';

const mockOptions: TimeframeOption[] = [
  { key: '1min', label: '1m' },
  { key: '5min', label: '5m' },
  { key: '15min', label: '15m' },
];

describe('TimeframeSelector', () => {
  const defaultProps = {
    options: mockOptions,
    selectedInterval: '1min',
    onIntervalChange: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('모든 타임프레임 옵션을 렌더링해야 한다', () => {
    render(<TimeframeSelector {...defaultProps} />);

    expect(screen.getByText('1m')).toBeInTheDocument();
    expect(screen.getByText('5m')).toBeInTheDocument();
    expect(screen.getByText('15m')).toBeInTheDocument();
  });

  it('선택된 interval을 올바르게 표시해야 한다', () => {
    render(<TimeframeSelector {...defaultProps} selectedInterval="5min" />);

    const selectedButton = screen.getByText('5m');
    expect(selectedButton).toHaveClass('bg-blue-500', 'text-white');
  });

  it('선택되지 않은 버튼은 기본 스타일을 가져야 한다', () => {
    render(<TimeframeSelector {...defaultProps} selectedInterval="1min" />);

    const unselectedButton = screen.getByText('5m');
    expect(unselectedButton).toHaveClass('bg-gray-100', 'text-gray-700');
  });

  it('버튼 클릭 시 onIntervalChange를 호출해야 한다', () => {
    const onIntervalChange = jest.fn();
    render(
      <TimeframeSelector
        {...defaultProps}
        onIntervalChange={onIntervalChange}
      />,
    );

    fireEvent.click(screen.getByText('5m'));

    expect(onIntervalChange).toHaveBeenCalledWith('5min');
  });

  it('호버 효과가 있어야 한다', () => {
    render(<TimeframeSelector {...defaultProps} />);

    const button = screen.getByText('5m');
    expect(button).toHaveClass('hover:bg-gray-200');
  });

  it('커스텀 className을 적용해야 한다', () => {
    const customClass = 'custom-class';
    render(<TimeframeSelector {...defaultProps} className={customClass} />);

    const container = screen.getByText('1m').closest('div');
    expect(container).toHaveClass(customClass);
  });

  it('접근성을 위한 적절한 구조를 가져야 한다', () => {
    render(<TimeframeSelector {...defaultProps} />);

    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(3);

    buttons.forEach(button => {
      expect(button).toHaveAttribute('type', 'button');
    });
  });
});
