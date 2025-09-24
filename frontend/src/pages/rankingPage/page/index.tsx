import { Suspense } from 'react';
import RankingHeader from '@/pages/rankingPage/ui/RankingHeader';
import RankingList from '@/pages/rankingPage/ui/RankingList';
import { useCurrentRanking } from '@/entities/ranking/model/hooks';
import RankingPageSkeleton from '@/pages/rankingPage/ui/RankingPageSkeleton';
import { RankingResponse } from '@/entities/ranking/model/response';

// 데이터를 사용하는 컴포넌트를 분리
function RankingPageContent() {
  const { data } = useCurrentRanking() as { data: RankingResponse };

  return (
    <main className="min-h-screen bg-gray-50" aria-label="현재 랭킹 페이지">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <RankingHeader />
        <RankingList
          rankings={data?.Out}
          myRanking={data?.my}
          baseTime={data?.baseTime}
        />
      </div>
    </main>
  );
}

// 메인 컴포넌트에서 Suspense로 감싸기
export default function RankingPage() {
  return (
    <Suspense fallback={<RankingPageSkeleton />}>
      <RankingPageContent />
    </Suspense>
  );
}
