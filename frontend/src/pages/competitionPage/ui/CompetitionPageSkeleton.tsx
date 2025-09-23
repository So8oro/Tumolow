import CompetitionHeaderSkeleton from '@/pages/competitionPage/ui/CompetitionHeaderSkeleton';
import CompetitionFilterSkeleton from '@/pages/competitionPage/ui/CompetitionFilterSkeleton';
import CompetitionListSkeleton from '@/pages/competitionPage/ui/CompetitionListSkeleton';

function CompetitionPageSkeleton() {
  return (
    <main className="min-h-screen bg-gray-50" aria-label="대회 페이지">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <CompetitionHeaderSkeleton />
        <CompetitionFilterSkeleton />
        <CompetitionListSkeleton />
      </div>
    </main>
  );
}

export default CompetitionPageSkeleton;
