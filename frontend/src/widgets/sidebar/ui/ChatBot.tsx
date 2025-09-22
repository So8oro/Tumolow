import ChatInputbar from '@/widgets/sidebar/ui/ChatInputbar';
import ChatList from '@/widgets/sidebar/ui/ChatList';
import useChatStore from '@/widgets/sidebar/model/useChatStore';
import ChatBubble from '@/widgets/sidebar/ui/ChatBubble';

function ChatBot() {
  const messages = useChatStore(state => state.chatList);

  return (
    <div
      role="region"
      aria-label="챗봇"
      className="flex h-full w-full flex-col overflow-hidden rounded-l-2xl border-l border-blue-100 bg-gradient-to-br from-blue-50 via-white to-indigo-50 shadow-xl"
    >
      <div className="flex items-center gap-3 bg-gradient-to-r from-blue-500 to-indigo-600 px-6 py-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
          <svg
            className="h-6 w-6 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-white">투모로우 봇</h3>
          <p className="text-sm text-blue-100">
            궁금한 것이 있으시면 언제든 물어보세요
          </p>
        </div>
        <div className="flex h-2 w-2 animate-pulse rounded-full bg-green-400"></div>
      </div>

      <div className="mt-4 flex-1 overflow-hidden bg-[#F6F7F9]">
        <ChatList>
          {messages.map(message => (
            <ChatBubble
              key={message.timestamp + message.sender}
              message={message}
            />
          ))}
        </ChatList>
      </div>

      <ChatInputbar />
    </div>
  );
}

export default ChatBot;
