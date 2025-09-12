import { api } from '@/shared/api/api';
import {
  getStockMetadataResponse,
  getStockInitialCandleResponse,
} from '@/entities/stock/model/response';

const getStockMetadata = async (stockCode: string) => {
  const response = await api.get(`/api/stocks/${stockCode}/latest`);
  return response.data as getStockMetadataResponse;
};

const getStockInitialCandle = async (stockCode: string) => {
  const response = await api.get(`/api/stocks/${stockCode}/candle`);
  return response.data as getStockInitialCandleResponse;
};

export { getStockMetadata, getStockInitialCandle };
