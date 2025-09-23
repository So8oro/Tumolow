import {
  CompetitionDetailUser,
  CompetitionDetailMy,
} from '@/entities/competition/model/response';
import CompetitionDetailRankingCard from '@/pages/competitionDetailPage/ui/CompetitionDetailRankingCard';

interface CompetitionDetailRankingProps {
  rankings?: CompetitionDetailUser[];
  myRanking?: CompetitionDetailMy;
  baseTime?: number;
}

function CompetitionDetailRanking({
  rankings = [],
  myRanking,
  baseTime,
}: CompetitionDetailRankingProps) {
  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      <div className="rounded-lg bg-gray-50 p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-800">대회 결과</h2>
          {baseTime && (
            <p className="text-sm text-gray-500">
              기준 시간: {formatTime(baseTime)}
            </p>
          )}
        </div>
      </div>

      {rankings.length > 0 ? (
        <div className="space-y-3">
          {rankings.map(user => (
            <CompetitionDetailRankingCard key={user.userId} user={user} />
          ))}
        </div>
      ) : (
        <div className="py-12 text-center">
          <p className="text-gray-500">대회 결과가 없습니다.</p>
        </div>
      )}

      {myRanking && (
        <div className="mt-8">
          <div className="mb-4 flex items-center gap-2">
            <div className="h-px flex-1 bg-gray-300" />
            <span className="text-sm font-medium text-gray-500">내 순위</span>
            <div className="h-px flex-1 bg-gray-300" />
          </div>
          <CompetitionDetailRankingCard
            user={{
              rank: myRanking.rank,
              userId: 0, // 현재 사용자 ID는 별도로 관리
              nickname: '나',
              totalAssets: myRanking.totalAssets,
              returnRate: myRanking.returnRate,
            }}
            isCurrentUser={true}
          />
        </div>
      )}

      {!myRanking && (
        <div className="mt-8">
          <div className="mb-4 flex items-center gap-2">
            <div className="h-px flex-1 bg-gray-300" />
            <span className="text-sm font-medium text-gray-500">내 순위</span>
            <div className="h-px flex-1 bg-gray-300" />
          </div>
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-6 text-center">
            <div className="flex items-center justify-center gap-2 text-gray-500">
              <svg
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                />
              </svg>
              <span>이 대회에 참가하지 않았습니다</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CompetitionDetailRanking;
