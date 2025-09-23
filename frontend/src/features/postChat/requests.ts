import { api } from '@/shared/api/api';
import useChatStore from '@/widgets/sidebar/model/useChatStore';

export const postChat = async (message: string) => {
  const response = await api.post('/api/chat', { message });
  useChatStore.getState().addChat({
    content: response.data.message,
    sender: 'bot',
    timestamp: new Date(),
  });
  return response.data;
};
