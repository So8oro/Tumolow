import { api } from '@/shared/api/api';
import { handleFetchError } from '@/shared';
import useChatStore from '@/widgets/sidebar/model/useChatStore';

export const postChat = async (message: string) => {
  try {
    const response = await api.post('/api/chat', { message });
    useChatStore.getState().addChat({
      content: response.data.message,
      sender: 'bot',
      timestamp: new Date(),
    });
    return response.data;
  } catch (error) {
    handleFetchError(error, '채팅 메시지 전송에 실패했습니다');
    return null;
  }
};
