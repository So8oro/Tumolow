import { useEffect } from 'react';
import useChatStore from '@/widgets/sidebar/model/useChatStore';

export default function ChatBootstrap() {
  const initializeChatStore = useChatStore(state => state.initializeChatStore);

  useEffect(() => {
    const cleanup = initializeChatStore();
    return cleanup;
  }, [initializeChatStore]);

  return null;
}
