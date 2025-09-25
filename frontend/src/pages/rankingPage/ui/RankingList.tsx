import { RankingUser, MyRanking } from '@/entities/ranking/model/response';
import RankingCard from '@/pages/rankingPage/ui/RankingCard';

interface RankingListProps {
  rankings: RankingUser[];
  myRanking: MyRanking;
  baseTime: number;
}

function RankingList({ rankings, myRanking, baseTime }: RankingListProps) {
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
    <div aria-label="순위 목록" className="space-y-6">
      <div className="rounded-lg bg-gray-50 p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-800">상위 10명</h2>
          <p className="text-sm text-gray-500">
            기준 시간: {formatTime(baseTime)}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {rankings?.map(user => (
          <RankingCard key={user.userId} user={user} />
        ))}
      </div>

      {myRanking?.rank > 10 && (
        <div className="mt-8">
          <div className="mb-4 flex items-center gap-2">
            <div className="h-px flex-1 bg-gray-300" />
            <span className="text-sm font-medium text-gray-500">내 순위</span>
            <div className="h-px flex-1 bg-gray-300" />
          </div>
          <RankingCard
            user={{
              rank: myRanking?.rank,
              userId: 0, // 현재 사용자 ID는 별도로 관리
              nickname: '나',
              totalAssets: myRanking?.totalAssets,
              returnRate: myRanking?.returnRate,
            }}
            isCurrentUser={true}
          />
        </div>
      )}
    </div>
  );
}

export default RankingList;
