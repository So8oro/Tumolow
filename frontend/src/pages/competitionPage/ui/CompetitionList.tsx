import { Competition } from '@/entities/competition/model/response';
import CompetitionCard from './CompetitionCard';

interface CompetitionListProps {
  competitions: Competition[];
  onCompetitionClick?: (competition: Competition) => void;
}

function CompetitionList({
  competitions,
  onCompetitionClick,
}: CompetitionListProps) {
  if (competitions.length === 0) {
    return (
      <div
        aria-label="대회 목록"
        className="flex flex-col items-center justify-center py-12 text-center"
      >
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
          <svg
            className="h-8 w-8 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
            />
          </svg>
        </div>
        <h3 className="mb-2 text-lg font-semibold text-gray-800">
          진행 중인 대회가 없습니다
        </h3>
        <p className="text-sm text-gray-500">
          새로운 대회가 시작되면 알려드릴게요!
        </p>
      </div>
    );
  }

  return (
    <div
      aria-label="대회 목록"
      className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
    >
      {competitions.map(competition => (
        <CompetitionCard
          key={competition.competitionId}
          competition={competition}
          onClick={() => onCompetitionClick?.(competition)}
        />
      ))}
    </div>
  );
}

export default CompetitionList;
