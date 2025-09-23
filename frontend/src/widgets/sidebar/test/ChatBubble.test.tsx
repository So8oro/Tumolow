import { render, screen } from '@testing-library/react';
import ChatBubble from '@/widgets/sidebar/ui/ChatBubble';
describe('ChatBubble', () => {
  test('이름 태그 메시지가 랜더링 되어야 한다.', () => {
    render(
      <ChatBubble
        message={{
          sender: 'user',
          content: 'test',
          timestamp: new Date(),
        }}
      />,
    );

    expect(
      screen.getByRole('listitem', { name: '채팅 버블' }),
    ).toBeInTheDocument();
    expect(screen.getByText('test')).toBeInTheDocument();
    expect(screen.getByText('U')).toBeInTheDocument();
  });
});
