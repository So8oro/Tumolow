import { RankingResponse } from '@/entities/ranking/model/response';

export const mockRankingData: RankingResponse = {
  Out: [
    {
      rank: 1,
      userId: 1001,
      nickname: '투자왕김씨',
      totalAssets: 15750000,
      returnRate: 25.75,
    },
    {
      rank: 2,
      userId: 1002,
      nickname: '주식고수',
      totalAssets: 14200000,
      returnRate: 18.9,
    },
    {
      rank: 3,
      userId: 1003,
      nickname: '워렌버핏Jr',
      totalAssets: 13800000,
      returnRate: 15.6,
    },
    {
      rank: 4,
      userId: 1004,
      nickname: '차트마스터',
      totalAssets: 13200000,
      returnRate: 12.45,
    },
    {
      rank: 5,
      userId: 1005,
      nickname: '테슬라러버',
      totalAssets: 12800000,
      returnRate: 10.2,
    },
    {
      rank: 6,
      userId: 1006,
      nickname: '삼성전자킹',
      totalAssets: 12500000,
      returnRate: 8.75,
    },
    {
      rank: 7,
      userId: 1007,
      nickname: '바이앤홀드',
      totalAssets: 12200000,
      returnRate: 7.3,
    },
    {
      rank: 8,
      userId: 1008,
      nickname: '기술분석가',
      totalAssets: 11900000,
      returnRate: 5.85,
    },
    {
      rank: 9,
      userId: 1009,
      nickname: '펀드매니저',
      totalAssets: 11600000,
      returnRate: 4.4,
    },
    {
      rank: 10,
      userId: 1010,
      nickname: '디지털투자자',
      totalAssets: 11300000,
      returnRate: 2.95,
    },
  ],
  my: {
    rank: 15,
    totalAssets: 10500000,
    returnRate: 5.25,
  },
  baseTime: 1649519654379,
};
