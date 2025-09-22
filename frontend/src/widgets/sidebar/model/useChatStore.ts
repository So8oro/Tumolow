import { create } from 'zustand';
import { Message } from './constants';

interface ChatState {
  chatList: Message[];
}

interface ChatAction {
  addChat: (chat: Message) => void;
  clearMessages: () => void;
  initializeChatStore: () => void;
}

const initialState: ChatState = {
  chatList: [
    {
      content:
        '안녕하세요! 투모로우 봇입니다. 궁금한 것이 있으시면 언제든 물어보세요.',
      sender: 'bot',
      timestamp: new Date(),
    },
  ],
};

const useChatStore = create<ChatState & ChatAction>()((set, get) => ({
  ...initialState,
  addChat: (chat: Message) => set({ chatList: [...get().chatList, chat] }),
  clearMessages: () => set({ chatList: initialState.chatList }),
  initializeChatStore: () => {
    const handleBeforeUnload = () => {
      set({ chatList: initialState.chatList });
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  },
}));

export default useChatStore;
