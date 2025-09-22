import {
  Competition,
  CompetitionDetailResponse,
} from '@/entities/competition/model/response';

export const mockCompetitions: Competition[] = [
  {
    competitionId: 12345,
    startTime: 1649515654379,
    endTime: 1649519654379,
    name: '천하제일 모투대회',
    description: '제 1회 대회',
  },
  {
    competitionId: 12346,
    startTime: 1649529654379,
    name: '모투대잔치',
    description: '제 2회 대회',
  },
  {
    competitionId: 12347,
    startTime: Date.now() + 86400000,
    name: '신규 투자자 환영 대회',
    description: '신규 투자자를 위한 특별 대회',
  },
  {
    competitionId: 12348,
    startTime: 1649500000000,
    endTime: 1649510000000,
    name: '완료된 대회 (참가 안함)',
    description: '참가하지 않은 대회',
  },
];

export const mockCompetitionDetails: Record<number, CompetitionDetailResponse> =
  {
    12345: {
      competitionId: 12345,
      startTime: 1649515654379,
      endTime: 1649519654379,
      name: '천하제일 모투대회',
      description: '제 1회 대회',
      Out: [
        {
          rank: 1,
          userId: 1,
          nickname: '투자왕',
          totalAssets: 2000000,
          returnRate: 25.5,
        },
        {
          rank: 2,
          userId: 2,
          nickname: '주식고수',
          totalAssets: 1800000,
          returnRate: 20.3,
        },
        {
          rank: 3,
          userId: 3,
          nickname: '차트마스터',
          totalAssets: 1600000,
          returnRate: 15.7,
        },
        {
          rank: 4,
          userId: 4,
          nickname: '금융천재',
          totalAssets: 1450000,
          returnRate: 12.8,
        },
        {
          rank: 5,
          userId: 5,
          nickname: '수익률킹',
          totalAssets: 1300000,
          returnRate: 10.2,
        },
        {
          rank: 6,
          userId: 6,
          nickname: '포트폴리오마스터',
          totalAssets: 1250000,
          returnRate: 8.9,
        },
        {
          rank: 7,
          userId: 7,
          nickname: '투자전문가',
          totalAssets: 1200000,
          returnRate: 7.5,
        },
        {
          rank: 8,
          userId: 8,
          nickname: '주식분석가',
          totalAssets: 1150000,
          returnRate: 6.2,
        },
        {
          rank: 9,
          userId: 9,
          nickname: '시장예측가',
          totalAssets: 1100000,
          returnRate: 4.8,
        },
        {
          rank: 10,
          userId: 10,
          nickname: '투자신동',
          totalAssets: 1050000,
          returnRate: 3.1,
        },
      ],
      my: {
        rank: 5,
        totalAssets: 1300000,
        returnRate: 10.2,
      },
      baseTime: 1649519654379,
    },
    12346: {
      competitionId: 12346,
      startTime: 1649529654379,
      name: '모투대잔치',
      description: '제 2회 대회',
      // 진행중인 대회 - 결과 없음
    },
    12347: {
      competitionId: 12347,
      startTime: Date.now() + 86400000,
      name: '신규 투자자 환영 대회',
      description: '신규 투자자를 위한 특별 대회',
      // 아직 시작하지 않은 대회
    },
    12348: {
      competitionId: 12348,
      startTime: 1649500000000,
      endTime: 1649510000000,
      name: '완료된 대회 (참가 안함)',
      description: '참가하지 않은 대회',
      Out: [
        {
          rank: 1,
          userId: 11,
          nickname: '대회우승자',
          totalAssets: 1800000,
          returnRate: 18.5,
        },
        {
          rank: 2,
          userId: 12,
          nickname: '투자명가',
          totalAssets: 1650000,
          returnRate: 15.2,
        },
        {
          rank: 3,
          userId: 13,
          nickname: '금융전문가',
          totalAssets: 1500000,
          returnRate: 12.5,
        },
        {
          rank: 4,
          userId: 14,
          nickname: '주식고수',
          totalAssets: 1400000,
          returnRate: 10.8,
        },
        {
          rank: 5,
          userId: 15,
          nickname: '포트폴리오킹',
          totalAssets: 1350000,
          returnRate: 9.3,
        },
        {
          rank: 6,
          userId: 16,
          nickname: '투자마스터',
          totalAssets: 1300000,
          returnRate: 7.8,
        },
        {
          rank: 7,
          userId: 17,
          nickname: '차트분석가',
          totalAssets: 1250000,
          returnRate: 6.2,
        },
        {
          rank: 8,
          userId: 18,
          nickname: '시장전문가',
          totalAssets: 1200000,
          returnRate: 4.9,
        },
        {
          rank: 9,
          userId: 19,
          nickname: '투자고수',
          totalAssets: 1150000,
          returnRate: 3.5,
        },
        {
          rank: 10,
          userId: 20,
          nickname: '수익률왕',
          totalAssets: 1100000,
          returnRate: 2.1,
        },
      ],
      // my 정보 없음 - 참가하지 않음
      baseTime: 1649510000000,
    },
  };
