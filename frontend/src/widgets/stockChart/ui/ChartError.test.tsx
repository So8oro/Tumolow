import React from 'react';
import { render, screen } from '@testing-library/react';
import { ChartError } from './ChartError';

describe('ChartError', () => {
  const mockError = new Error('테스트 에러 메시지');

  test('에러 메시지가 렌더링된다', () => {
    render(<ChartError error={mockError} />);

    expect(screen.getByText('차트 로딩 오류')).toBeInTheDocument();
    expect(screen.getByText('테스트 에러 메시지')).toBeInTheDocument();
  });

  test('컨테이너에 올바른 스타일이 적용된다', () => {
    const { container } = render(<ChartError error={mockError} />);

    const containerElement = container.firstChild as HTMLElement;
    expect(containerElement).toHaveClass(
      'flex',
      'h-full',
      'flex-col',
      'items-center',
      'justify-center',
    );
  });

  test('커스텀 className이 적용된다', () => {
    const customClassName = 'custom-error';
    const { container } = render(
      <ChartError error={mockError} className={customClassName} />,
    );

    const containerElement = container.firstChild as HTMLElement;
    expect(containerElement).toHaveClass(customClassName);
  });

  test('제목에 올바른 스타일이 적용된다', () => {
    render(<ChartError error={mockError} />);

    const title = screen.getByText('차트 로딩 오류');
    expect(title).toHaveClass('text-lg', 'font-semibold', 'text-gray-900');
  });

  test('에러 메시지에 올바른 스타일이 적용된다', () => {
    render(<ChartError error={mockError} />);

    const errorMessage = screen.getByText('테스트 에러 메시지');
    expect(errorMessage).toHaveClass('mt-2', 'text-sm', 'text-gray-600');
  });

  test('다른 에러 메시지도 올바르게 렌더링된다', () => {
    const anotherError = new Error('다른 에러 메시지');
    render(<ChartError error={anotherError} />);

    expect(screen.getByText('차트 로딩 오류')).toBeInTheDocument();
    expect(screen.getByText('다른 에러 메시지')).toBeInTheDocument();
  });

  test('빈 에러 메시지도 처리된다', () => {
    const emptyError = new Error('');
    render(<ChartError error={emptyError} />);

    expect(screen.getByText('차트 로딩 오류')).toBeInTheDocument();
    // 빈 문자열은 여러 요소에서 찾을 수 있으므로 querySelector로 확인
    const errorMessageElement = document.querySelector('.text-gray-600');
    expect(errorMessageElement).toBeInTheDocument();
  });

  test('에러 객체의 message 속성이 없어도 처리된다', () => {
    const errorWithoutMessage = { name: 'Error' } as Error;
    render(<ChartError error={errorWithoutMessage} />);

    expect(screen.getByText('차트 로딩 오류')).toBeInTheDocument();
  });
});
