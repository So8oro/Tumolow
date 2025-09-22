export interface Competition {
  competitionId: number;
  startTime: number;
  endTime?: number;
  name: string;
  description?: string;
}

export interface CompetitionResponse {
  Out: Competition[];
}

export interface CompetitionDetailUser {
  rank: number;
  userId: number;
  nickname: string;
  totalAssets: number;
  returnRate: number;
}

export interface CompetitionDetailMy {
  rank: number;
  totalAssets: number;
  returnRate: number;
}

export interface CompetitionDetailResponse {
  competitionId: number;
  startTime: number;
  endTime?: number;
  name: string;
  description?: string;
  Out?: CompetitionDetailUser[];
  my?: CompetitionDetailMy;
  baseTime?: number;
}

export type CompetitionStatus = 'not_started' | 'in_progress' | 'completed';
