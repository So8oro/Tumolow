import { api } from '@/shared/api/api';
import { handleFetchError } from '@/shared';
import {
  getStockMetadataResponse,
  getStockInitialCandleResponse,
  getOrderBookResponse,
} from '@/entities/stock/model/response';

const getStockMetadata = async (stockCode: string) => {
  try {
    const response = await api.get(`/api/stocks/${stockCode}/latest`);
    return response.data as getStockMetadataResponse;
  } catch (error) {
    handleFetchError(error, '주식 메타데이터를 불러올 수 없습니다');
    return null;
  }
};

const getStockInitialCandle = async (stockCode: string, interval: string) => {
  try {
    const url = `/api/stocks/${stockCode}/candle?interval=${interval}`;
    console.log('API 요청 URL:', url);
    const response = await api.get(url);
    console.log('API 응답:', {
      interval,
      dataLength: response.data?.Out?.length,
    });
    return response.data as getStockInitialCandleResponse;
  } catch (error) {
    handleFetchError(error, '주식 차트 데이터를 불러올 수 없습니다');
    return null;
  }
};

const getStockCandle = async (
  stockCode: string,
  interval: string,
  from: number,
  to: number,
) => {
  try {
    const response = await api.get(`/api/stocks/${stockCode}/candle`, {
      params: { interval, from: from.toString(), to: to.toString() },
    });
    return response.data as getStockInitialCandleResponse;
  } catch (error) {
    handleFetchError(error, '주식 차트 데이터를 불러올 수 없습니다');
    return null;
  }
};

const subscribeOrderBook = (
  stockCode: string,
  onMessage: (data: getOrderBookResponse) => void,
) => {
  const eventSource = new EventSource(
    `${process.env.BASE_URL}/sse/stocks/${stockCode}/quotes`,
  );

  eventSource.onmessage = event => {
    try {
      // "Connected:" 같은 연결 메시지는 무시
      if (event.data.startsWith('Connected:') || event.data.trim() === '') {
        return;
      }

      const data = JSON.parse(event.data) as getOrderBookResponse;
      onMessage(data);
    } catch (error) {
      console.error('호가창 데이터 파싱 오류:', error);
    }
  };

  eventSource.onerror = error => {
    console.error('SSE 연결 오류:', error);
  };

  return eventSource;
};

export {
  getStockMetadata,
  getStockInitialCandle,
  getStockCandle,
  subscribeOrderBook,
};
