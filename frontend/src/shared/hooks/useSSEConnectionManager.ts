import { useRef, useEffect, useCallback } from 'react';

interface SSEConnection {
  url: string;
  eventSource: EventSource;
  subscribers: Map<
    string,
    {
      onMessage: (data: any) => void;
      onError?: (error: Error) => void;
    }
  >;
}

class SSEConnectionManager {
  private connections = new Map<string, SSEConnection>();

  subscribe(
    url: string,
    subscriberId: string,
    onMessage: (data: any) => void,
    onError?: (error: Error) => void,
  ): EventSource {
    const existingConnection = this.connections.get(url);

    if (existingConnection) {
      // 기존 연결에 구독자 추가/업데이트
      existingConnection.subscribers.set(subscriberId, { onMessage, onError });
      return existingConnection.eventSource;
    }

    // 새로운 연결 생성
    const eventSource = new EventSource(url);
    const connection: SSEConnection = {
      url,
      eventSource,
      subscribers: new Map([[subscriberId, { onMessage, onError }]]),
    };

    eventSource.onmessage = event => {
      try {
        if (event.data.startsWith('Connected:') || event.data.trim() === '') {
          return;
        }
        const data = JSON.parse(event.data);
        // 모든 구독자에게 데이터 전송
        connection.subscribers.forEach(({ onMessage }) => {
          onMessage(data);
        });
      } catch (error) {
        connection.subscribers.forEach(({ onError }) => {
          onError?.(new Error('Failed to parse SSE message'));
        });
      }
    };

    eventSource.onerror = error => {
      connection.subscribers.forEach(({ onError }) => {
        onError?.(new Error('SSE connection failed'));
      });
    };

    this.connections.set(url, connection);
    return eventSource;
  }

  unsubscribe(url: string, subscriberId: string) {
    const connection = this.connections.get(url);
    if (!connection) return;

    connection.subscribers.delete(subscriberId);

    // 구독자가 없으면 연결 종료
    if (connection.subscribers.size === 0) {
      connection.eventSource.close();
      this.connections.delete(url);
    }
  }

  getConnectionCount(): number {
    return this.connections.size;
  }

  getAllConnections(): string[] {
    return Array.from(this.connections.keys());
  }
}

// 싱글톤 인스턴스
const sseManager = new SSEConnectionManager();

// 전역 접근을 위한 함수들
export const getSSEConnectionCount = () => sseManager.getConnectionCount();
export const getSSEConnections = () => sseManager.getAllConnections();

/**
 * SSE 연결을 관리하는 훅
 * 중복 연결을 방지하고 구독자 기반으로 연결을 관리
 */
export const useSSEConnection = (
  url: string,
  subscriberId: string,
  onMessage: (data: any) => void,
  onError?: (error: Error) => void,
) => {
  const subscriberIdRef = useRef(subscriberId);
  const onMessageRef = useRef(onMessage);
  const onErrorRef = useRef(onError);

  // 함수 참조를 최신으로 유지
  useEffect(() => {
    onMessageRef.current = onMessage;
    onErrorRef.current = onError;
  }, [onMessage, onError]);

  // 메모이제이션된 핸들러 함수들
  const handleMessage = useCallback((data: any) => {
    onMessageRef.current(data);
  }, []);

  const handleError = useCallback((error: Error) => {
    onErrorRef.current?.(error);
  }, []);

  useEffect(() => {
    // URL이 변경될 때만 새로운 연결 생성
    const eventSource = sseManager.subscribe(
      url,
      subscriberIdRef.current,
      handleMessage,
      handleError,
    );

    return () => {
      sseManager.unsubscribe(url, subscriberIdRef.current);
    };
  }, [url]); // URL만 의존성으로 유지

  return {
    getConnectionCount: () => sseManager.getConnectionCount(),
    getAllConnections: () => sseManager.getAllConnections(),
  };
};
