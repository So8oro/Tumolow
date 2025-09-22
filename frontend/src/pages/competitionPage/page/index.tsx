import { useState, useMemo, Suspense } from 'react';
import { Competition } from '@/entities/competition/model/response';
import CompetitionHeader from '@/pages/competitionPage/ui/CompetitionHeader';
import CompetitionFilter from '@/pages/competitionPage/ui/CompetitionFilter';
import CompetitionList from '@/pages/competitionPage/ui/CompetitionList';
import { useCompetition } from '@/entities/competition/model/hooks';
import CompetitionPageSkeleton from '@/pages/competitionPage/ui/CompetitionPageSkeleton';

type FilterType = 'all' | 'ongoing' | 'upcoming' | 'ended';

function CompetitionPageContent() {
  const [filter, setFilter] = useState<FilterType>('all');
  const { data } = useCompetition();
  console.log(data?.Out);

  const filteredCompetitions = useMemo(() => {
    if (!data?.Out) return [];

    const now = Date.now();

    return data.Out.filter(competition => {
      switch (filter) {
        case 'ongoing':
          return (
            now >= competition.startTime &&
            (!competition.endTime || now <= competition.endTime)
          );
        case 'upcoming':
          return now < competition.startTime;
        case 'ended':
          return competition.endTime && now > competition.endTime;
        default:
          return true;
      }
    });
  }, [filter, data]);

  const handleCompetitionClick = (competition: Competition) => {
    console.log('대회 클릭:', competition);
    // TODO: 대회 상세 페이지로 이동
  };

  return (
    <main className="min-h-screen bg-gray-50" aria-label="대회 페이지">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <CompetitionHeader />

        <CompetitionFilter onFilterChange={setFilter} />

        <CompetitionList
          competitions={filteredCompetitions || []}
          onCompetitionClick={handleCompetitionClick}
        />
      </div>
    </main>
  );
}

export default function CompetitionPage() {
  return (
    <Suspense fallback={<CompetitionPageSkeleton />}>
      <CompetitionPageContent />
    </Suspense>
  );
}
