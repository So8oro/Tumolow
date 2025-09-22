import { render, screen } from '@testing-library/react';
import ChatList from '@/widgets/sidebar/ui/ChatList';
import { mockMessage } from '@/widgets/sidebar/model/mocks';
import useChatStore from '@/widgets/sidebar/model/useChatStore';
import Message from '@/widgets/sidebar/ui/ChatBubble';

describe('ScrollableList', () => {
  beforeEach(() => {
    useChatStore.setState({ chatList: mockMessage });
    render(
      <ChatList>
        {mockMessage.map(example => (
          <Message key={example.timestamp + example.sender} message={example} />
        ))}
      </ChatList>,
    );
  });

  test('스크롤 가능한 리스트가 랜더링 되어야 한다.', () => {
    expect(
      screen.getByRole('list', { name: '채팅 버블 리스트' }),
    ).toBeInTheDocument();
  });

  test('스크롤 가능한 리스트에 메시지가 랜더링 되어야 한다.', () => {
    mockMessage.forEach(example => {
      expect(screen.getByText(example.content)).toBeInTheDocument();
      expect(
        screen.getByText(example.sender === 'user' ? 'U' : '🤖'),
      ).toBeInTheDocument();
    });
  });
});
