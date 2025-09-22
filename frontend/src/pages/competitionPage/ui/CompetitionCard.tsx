import { Competition } from '@/entities/competition/model/response';

interface CompetitionCardProps {
  competition: Competition;
  onClick: () => void;
}

function CompetitionCard({ competition, onClick }: CompetitionCardProps) {
  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const now = Date.now();
  const getStatus = () => {
    if (competition.endTime && now > competition.endTime) {
      return 'ended';
    }
    if (now < competition.startTime) {
      return 'upcoming';
    }
    return 'ongoing';
  };

  const status = getStatus();

  const statusText = {
    ended: '종료',
    upcoming: '시작 전',
    ongoing: '진행 중',
  };

  const statusColor = {
    ended: 'text-gray-600 bg-gray-100',
    upcoming: 'text-blue-600 bg-blue-100',
    ongoing: 'text-green-600 bg-green-100',
  };

  const handleClick = () => {
    onClick();
  };

  return (
    <div
      aria-label="대회 카드"
      className="group cursor-pointer rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition-all duration-200 hover:scale-[1.02] hover:shadow-lg"
      onClick={handleClick}
    >
      <div className="mb-4 flex items-start justify-between">
        <div className="flex-1">
          <h3 className="text-xl font-bold text-gray-800 transition-colors group-hover:text-blue-600">
            {competition.name}
          </h3>
          <p className="mt-1 text-sm text-gray-600">
            {competition.description}
          </p>
        </div>
        <span
          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${statusColor[status]}`}
        >
          {statusText[status]}
        </span>
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <svg
            className="h-4 w-4 text-blue-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <span className="font-medium">시작:</span>
          <span>{formatDate(competition.startTime)}</span>
        </div>

        {competition.endTime && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <svg
              className="h-4 w-4 text-red-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span className="font-medium">종료:</span>
            <span>{formatDate(competition.endTime)}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default CompetitionCard;
