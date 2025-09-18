import { get } from '@/shared/api/api';
import { RealtimeChartResponse } from '@widgets/realtimechart/model/realtimechartTypes';

export const getRealtimeChart = async (sortBy: string) => {
  const response = await get<RealtimeChartResponse>(`/api/stocks/ranking?sortBy=${sortBy}`);
  return response;
};