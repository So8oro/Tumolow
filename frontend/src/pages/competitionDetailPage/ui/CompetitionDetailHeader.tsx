import { CompetitionDetailResponse } from '@/entities/competition/model/response';

interface CompetitionDetailHeaderProps {
  competition: CompetitionDetailResponse;
}

function CompetitionDetailHeader({
  competition,
}: CompetitionDetailHeaderProps) {
  const formatDateTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="mb-8">
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-r from-purple-400 to-pink-500">
            <svg
              className="h-6 w-6 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"
              />
            </svg>
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              {competition.name}
            </h1>
            <p className="text-lg text-gray-600">완료된 대회</p>
          </div>
        </div>

        {competition.description && (
          <p className="mb-4 text-gray-700">{competition.description}</p>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-lg bg-gray-50 p-4">
            <h3 className="mb-1 text-sm font-medium text-gray-500">시작일시</h3>
            <p className="text-lg font-semibold text-gray-900">
              {formatDateTime(competition.startTime)}
            </p>
          </div>
          {competition.endTime && (
            <div className="rounded-lg bg-gray-50 p-4">
              <h3 className="mb-1 text-sm font-medium text-gray-500">
                종료일시
              </h3>
              <p className="text-lg font-semibold text-gray-900">
                {formatDateTime(competition.endTime)}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default CompetitionDetailHeader;
