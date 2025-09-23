import { useState, useEffect, useRef } from 'react';
import { subscribeExecutionNotification } from '../api/requests';
import { ExecutionNotification } from '../api/requests';

/**
 * 체결통보 SSE 구독 훅
 * @param isLoggedIn 로그인 상태
 * @returns 체결통보 데이터, 로딩 상태, 에러 상태
 */
export const useExecutionNotification = (isLoggedIn: boolean) => {
  const [notifications, setNotifications] = useState<ExecutionNotification[]>(
    [],
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const eventSourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    if (!isLoggedIn) {
      console.log('사용자가 로그인되지 않아 체결통보 구독을 건너뜁니다.');
      return;
    }

    setIsLoading(true);
    setError(null);

    const eventSource = subscribeExecutionNotification(notification => {
      setNotifications(prev => {
        // 새로운 체결통보를 맨 앞에 추가하고 최대 50개까지만 유지
        const newNotifications = [notification, ...prev].slice(0, 50);
        return newNotifications;
      });
      setIsLoading(false);
    });

    eventSourceRef.current = eventSource;

    return () => {
      eventSource.close();
      eventSourceRef.current = null;
    };
  }, [isLoggedIn]);

  return { notifications, isLoading, error };
};
