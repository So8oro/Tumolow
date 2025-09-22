import { api } from '@/shared/api/api';
import { RealtimeChartResponse } from '@widgets/realtimechart/model/realtimechartTypes';

export const getRealtimeChart = async (sortBy: string) => {
  const response = await api.get(`/api/stocks/ranking?sortBy=${sortBy}`);
  return response.data as RealtimeChartResponse;
};