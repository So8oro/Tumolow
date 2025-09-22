export interface Competition {
  competitionId: number;
  startTime: number;
  endTime?: number;
  name: string;
  description: string;
}

export interface CompetitionResponse {
  Out: Competition[];
}
