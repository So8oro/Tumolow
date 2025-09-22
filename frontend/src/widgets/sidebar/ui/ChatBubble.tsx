import { Message } from '@/widgets/sidebar/model/constants';

function ChatBubble({ message }: { message: Message }) {
  const isUser = message.sender === 'user';

  return (
    <div
      className={`mb-4 flex flex-col gap-2 ${
        isUser ? 'ml-8 items-end' : 'mr-8 items-start'
      }`}
      role="listitem"
      aria-label="채팅 버블"
    >
      <div
        className={`flex items-center gap-2 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
      >
        <div
          className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium ${
            isUser
              ? 'bg-blue-500 text-white'
              : 'bg-gradient-to-br from-indigo-400 to-purple-500 text-white'
          }`}
        >
          {isUser ? 'U' : '🤖'}
        </div>
        <span className="text-xs font-medium text-gray-600">
          {isUser ? '사용자' : '투모로우 봇'}
        </span>
        <span className="text-xs text-gray-400">
          {message.timestamp.toLocaleTimeString('ko-KR', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </span>
      </div>
      <div
        className={`max-w-xs rounded-2xl px-4 py-3 text-sm shadow-sm transition-all duration-200 hover:shadow-md ${
          isUser
            ? 'rounded-br-sm bg-gradient-to-r from-blue-500 to-blue-600 text-white'
            : 'rounded-bl-sm border border-gray-200 bg-white text-gray-800'
        }`}
      >
        <p className="leading-relaxed">{message.content}</p>
      </div>
    </div>
  );
}

export default ChatBubble;
