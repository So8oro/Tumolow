import { api } from '@/shared/api/api';
import { getStockMetadataResponse } from '@/entities/stock/model/response';

const getStockMetadata = async (stockCode: string) => {
  const response = await api.get(`/api/stocks/${stockCode}/latest`);
  return response.data as getStockMetadataResponse;
};

export { getStockMetadata };
