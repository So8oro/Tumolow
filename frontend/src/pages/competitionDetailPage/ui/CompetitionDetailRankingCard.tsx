import { CompetitionDetailUser } from '@/entities/competition/model/response';

interface CompetitionDetailRankingCardProps {
  user: CompetitionDetailUser;
  isCurrentUser?: boolean;
}

function CompetitionDetailRankingCard({
  user,
  isCurrentUser = false,
}: CompetitionDetailRankingCardProps) {
  const getRankColor = (rank: number) => {
    if (rank === 1)
      return 'bg-gradient-to-r from-yellow-400 to-yellow-500 text-white';
    if (rank <= 3)
      return 'bg-gradient-to-r from-gray-400 to-gray-500 text-white';
    return 'bg-gradient-to-r from-orange-400 to-orange-500 text-white';
  };

  const getReturnRateColor = (returnRate: number) => {
    if (returnRate > 0) return 'text-green-600';
    if (returnRate < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ko-KR', {
      style: 'currency',
      currency: 'KRW',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatReturnRate = (rate: number) => {
    const sign = rate >= 0 ? '+' : '';
    return `${sign}${rate.toFixed(2)}%`;
  };

  return (
    <div
      className={`group rounded-xl border p-6 shadow-sm transition-all duration-200 ${
        isCurrentUser
          ? 'border-blue-300 bg-gradient-to-r from-blue-50 to-indigo-50'
          : 'border-gray-200 bg-white'
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-full text-lg font-bold ${getRankColor(
              user.rank,
            )}`}
          >
            {user.rank}
          </div>
          <div>
            <h3
              className={`text-xl font-bold ${
                isCurrentUser ? 'text-blue-800' : 'text-gray-800'
              }`}
            >
              {user.nickname}
            </h3>
            {user.userId !== 0 && (
              <p className="text-sm text-gray-500">ID: {user.userId}</p>
            )}
          </div>
        </div>

        <div className="text-right">
          <div className="text-lg font-semibold text-gray-800">
            {formatCurrency(user.totalAssets)}
          </div>
          <div
            className={`text-sm font-medium ${getReturnRateColor(user.returnRate)}`}
          >
            {formatReturnRate(user.returnRate)}
          </div>
        </div>
      </div>

      {isCurrentUser && (
        <div className="mt-4 flex items-center gap-2 rounded-lg bg-blue-100 px-3 py-2">
          <svg
            className="h-4 w-4 text-blue-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <span className="text-sm font-medium text-blue-800">
            내 순위입니다
          </span>
        </div>
      )}
    </div>
  );
}

export default CompetitionDetailRankingCard;
