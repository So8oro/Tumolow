export interface RankingUser {
  rank: number;
  userId: number;
  nickname: string;
  totalAssets: number;
  returnRate: number;
}

export interface MyRanking {
  rank: number;
  totalAssets: number;
  returnRate: number;
}

export interface RankingResponse {
  Out: RankingUser[];
  my: MyRanking;
  baseTime: number;
}
