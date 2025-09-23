import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { TimeframeSelector, TimeframeOption } from './TimeframeSelector';

describe('TimeframeSelector', () => {
  const mockOptions: TimeframeOption[] = [
    { key: '1min', label: '1분' },
    { key: '5min', label: '5분' },
    { key: '1hour', label: '1시간' },
  ];

  const mockOnIntervalChange = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('모든 옵션이 렌더링된다', () => {
    render(
      <TimeframeSelector
        options={mockOptions}
        selectedInterval="1min"
        onIntervalChange={mockOnIntervalChange}
      />,
    );

    expect(screen.getByText('1분')).toBeInTheDocument();
    expect(screen.getByText('5분')).toBeInTheDocument();
    expect(screen.getByText('1시간')).toBeInTheDocument();
  });

  test('선택된 옵션이 올바른 스타일을 가진다', () => {
    render(
      <TimeframeSelector
        options={mockOptions}
        selectedInterval="5min"
        onIntervalChange={mockOnIntervalChange}
      />,
    );

    const selectedButton = screen.getByText('5분');
    expect(selectedButton).toHaveClass('bg-blue-500', 'text-white');
  });

  test('선택되지 않은 옵션이 올바른 스타일을 가진다', () => {
    render(
      <TimeframeSelector
        options={mockOptions}
        selectedInterval="1min"
        onIntervalChange={mockOnIntervalChange}
      />,
    );

    const unselectedButton = screen.getByText('5분');
    expect(unselectedButton).toHaveClass('bg-gray-100', 'text-gray-700');
  });

  test('옵션 클릭 시 onIntervalChange가 호출된다', () => {
    render(
      <TimeframeSelector
        options={mockOptions}
        selectedInterval="1min"
        onIntervalChange={mockOnIntervalChange}
      />,
    );

    const button = screen.getByText('5분');
    fireEvent.click(button);

    expect(mockOnIntervalChange).toHaveBeenCalledWith('5min');
    expect(mockOnIntervalChange).toHaveBeenCalledTimes(1);
  });

  test('여러 옵션을 클릭하면 각각 올바르게 호출된다', () => {
    render(
      <TimeframeSelector
        options={mockOptions}
        selectedInterval="1min"
        onIntervalChange={mockOnIntervalChange}
      />,
    );

    fireEvent.click(screen.getByText('5분'));
    fireEvent.click(screen.getByText('1시간'));

    expect(mockOnIntervalChange).toHaveBeenCalledWith('5min');
    expect(mockOnIntervalChange).toHaveBeenCalledWith('1hour');
    expect(mockOnIntervalChange).toHaveBeenCalledTimes(2);
  });

  test('컨테이너에 올바른 스타일이 적용된다', () => {
    const { container } = render(
      <TimeframeSelector
        options={mockOptions}
        selectedInterval="1min"
        onIntervalChange={mockOnIntervalChange}
      />,
    );

    const containerElement = container.firstChild as HTMLElement;
    expect(containerElement).toHaveClass(
      'flex',
      'items-center',
      'gap-2',
      'border-b',
      'border-gray-100',
    );
  });

  test('커스텀 className이 적용된다', () => {
    const customClassName = 'custom-selector';
    const { container } = render(
      <TimeframeSelector
        options={mockOptions}
        selectedInterval="1min"
        onIntervalChange={mockOnIntervalChange}
        className={customClassName}
      />,
    );

    const containerElement = container.firstChild as HTMLElement;
    expect(containerElement).toHaveClass(customClassName);
  });

  test('빈 옵션 배열이어도 정상적으로 렌더링된다', () => {
    render(
      <TimeframeSelector
        options={[]}
        selectedInterval=""
        onIntervalChange={mockOnIntervalChange}
      />,
    );

    // 버튼이 없어야 함
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  test('선택된 옵션이 없어도 정상적으로 렌더링된다', () => {
    render(
      <TimeframeSelector
        options={mockOptions}
        selectedInterval=""
        onIntervalChange={mockOnIntervalChange}
      />,
    );

    // 모든 버튼이 선택되지 않은 스타일을 가져야 함
    const buttons = screen.getAllByRole('button');
    buttons.forEach(button => {
      expect(button).toHaveClass('bg-gray-100', 'text-gray-700');
    });
  });

  test('버튼에 올바른 기본 스타일이 적용된다', () => {
    render(
      <TimeframeSelector
        options={mockOptions}
        selectedInterval="1min"
        onIntervalChange={mockOnIntervalChange}
      />,
    );

    const button = screen.getByText('1분');
    expect(button).toHaveClass(
      'rounded-md',
      'px-3',
      'py-1.5',
      'text-sm',
      'font-medium',
      'transition-colors',
    );
    expect(button).toHaveAttribute('type', 'button');
  });
});
