import { Competition } from '@/entities/competition/model/response';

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
    endTime: Date.now() + 172800000,
    name: '신규 투자자 환영 대회',
    description: '신규 투자자를 위한 특별 대회',
  },
];
