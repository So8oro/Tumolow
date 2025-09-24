import { api } from '@/shared/api/api';
import { handleFetchError } from '@/shared';
import { RealtimeChartResponse } from '@widgets/realtimechart/model/realtimechartTypes';

// 한글 탭 값을 영어 API 파라미터로 변환하는 매핑
const sortByMapping: Record<string, string> = {
  거래대금: 'amount',
  거래량: 'volume',
  급상승: 'gainers',
  급하락: 'losers',
};

export const getRealtimeChart = async (sortBy: string) => {
  try {
    const englishSortBy = sortByMapping[sortBy] || 'amount';
    const response = await api.get(
      `/api/stocks/ranking?sortBy=${englishSortBy}`,
    );
    return response.data as RealtimeChartResponse;
  } catch (error) {
    handleFetchError(error, '실시간 차트 데이터를 불러올 수 없습니다');
    return null;
  }
};
