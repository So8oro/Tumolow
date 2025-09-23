/**
 * 체결통보 SSE 구독 API
 */

export interface ExecutionNotification {
  execId: number;
  orderId: number;
  stockCode: string;
  stockName: string;
  execPrice: number;
  execQty: number;
  execTotPrice: number;
  execTime: number;
  orderType: 'BUY' | 'SELL';
}

/**
 * 체결통보 SSE 구독 함수
 * @param onMessage 체결통보 메시지 수신 시 콜백
 * @returns EventSource 인스턴스
 */
export const subscribeExecutionNotification = (
  onMessage: (notification: ExecutionNotification) => void,
) => {
  const baseUrl = process.env.BASE_URL || 'http://localhost:8080';
  const url = `${baseUrl}/sse/user/trades`;

  const eventSource = new EventSource(url);

  eventSource.onmessage = event => {
    try {
      // "Connected:" 같은 연결 메시지는 무시
      if (event.data.startsWith('Connected:') || event.data.trim() === '') {
        return;
      }

      const notification = JSON.parse(event.data) as ExecutionNotification;
      onMessage(notification);
    } catch (error) {
      console.error('체결통보 데이터 파싱 오류:', error);
    }
  };

  eventSource.onerror = error => {
    console.error('체결통보 SSE 연결 오류:', error);
  };

  return eventSource;
};
