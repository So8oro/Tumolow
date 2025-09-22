import { render, screen } from '@testing-library/react';
import ChatBot from '@/widgets/sidebar/ui/ChatBot';

describe('ChatBot', () => {
  beforeEach(() => {
    render(<ChatBot />);
  });

  test('챗봇이 랜더링 되어야 한다.', () => {
    expect(screen.getByRole('region', { name: '챗봇' })).toBeInTheDocument();
  });

  test('챗봇 창에 채팅 버블 리스트가 랜더링 되어야 한다.', () => {
    expect(
      screen.getByRole('list', { name: '채팅 버블 리스트' }),
    ).toBeInTheDocument();
  });

  test('챗봇 창에 채팅 입력창이 랜더링 되어야 한다.', () => {
    expect(
      screen.getByRole('textbox', { name: '채팅 입력창' }),
    ).toBeInTheDocument();
  });
});
