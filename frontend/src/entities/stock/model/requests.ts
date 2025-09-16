import { api } from '@/shared/api/api';
import {
  getStockMetadataResponse,
  getStockInitialCandleResponse,
} from '@/entities/stock/model/response';

const getStockMetadata = async (stockCode: string) => {
  const response = await api.get(`/api/stocks/${stockCode}/latest`);
  return response.data as getStockMetadataResponse;
};

const getStockInitialCandle = async (stockCode: string, interval: string) => {
  const response = await api.get(
    `/api/stocks/${stockCode}/candle?interval=${interval}`,
  );
  return response.data as getStockInitialCandleResponse;
};

const getStockCandle = async (
  stockCode: string,
  interval: string,
  from: number,
  to: number,
) => {
  const response = await api.get(`/api/stocks/${stockCode}/candle`, {
    params: { interval, from: from.toString(), to: to.toString() },
  });
  return response.data as getStockInitialCandleResponse;
};

export { getStockMetadata, getStockInitialCandle, getStockCandle };
