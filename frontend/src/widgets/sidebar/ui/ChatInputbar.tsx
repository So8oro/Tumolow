import { submitChatting } from '@/widgets/sidebar/model';
import { FormEvent } from 'react';

function ChatInputbar() {
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    submitChatting(e);
  };

  return (
    <div className="border-t border-blue-100 bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-6">
      <form onSubmit={handleSubmit} className="flex items-center gap-3">
        <div className="relative flex-1">
          <input
            type="text"
            name="text"
            role="textbox"
            aria-label="채팅 입력창"
            placeholder="메시지를 입력하세요..."
            autoComplete="off"
            className="h-12 w-full rounded-full border-2 border-blue-200 bg-white px-6 pr-12 text-sm text-gray-800 shadow-sm transition-all duration-200 placeholder:text-gray-400 hover:shadow-md focus:border-blue-400 focus:ring-4 focus:ring-blue-100 focus:outline-none"
          />
          <div className="absolute top-1/2 right-4 -translate-y-1/2">
            <svg
              className="h-5 w-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
        </div>
        <button
          type="submit"
          className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg transition-all duration-200 hover:from-blue-600 hover:to-indigo-700 hover:shadow-xl active:scale-95"
          aria-label="메시지 보내기"
        >
          <svg
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
            />
          </svg>
        </button>
      </form>
    </div>
  );
}

export default ChatInputbar;
