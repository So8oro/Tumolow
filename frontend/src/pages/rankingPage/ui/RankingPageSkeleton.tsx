import RankingHeaderSkeleton from '@/pages/rankingPage/ui/RankingHeaderSkeleton';
import RankingListSkeleton from '@/pages/rankingPage/ui/RankingListSkeleton';

function RankingPageSkeleton() {
  return (
    <main className="min-h-screen bg-gray-50" aria-label="현재 랭킹 페이지">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <RankingHeaderSkeleton />
        <RankingListSkeleton />
      </div>
    </main>
  );
}

export default RankingPageSkeleton;
