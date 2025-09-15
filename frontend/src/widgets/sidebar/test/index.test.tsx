import { render, screen } from '@testing-library/react';
import Sidebar from '../index';

describe('Sidebar', () => {
  beforeEach(() => {
    render(<Sidebar />);
  });

  test('Sidebar 컴포넌트가 렌더링 된다.', () => {
    expect(
      screen.getByRole('navigation', { name: '사이드바' }),
    ).toBeInTheDocument();
  });

  test('Sidebar 컴포넌트에 콘텐츠 컴포넌트가 렌더링 된다.', () => {
    expect(
      screen.getByRole('article', { name: '사이드바 콘텐츠' }),
    ).toBeInTheDocument();
  });

  test('Sidebar 컴포넌트에 버튼 리스트 컴포넌트가 렌더링 된다.', () => {
    expect(screen.getByLabelText('사이드바 버튼 리스트')).toBeInTheDocument();
  });
});
