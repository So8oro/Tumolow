import { useState, useMemo, Suspense } from 'react';
import { Competition } from '@/entities/competition/model/response';
import CompetitionHeader from '@/pages/competitionPage/ui/CompetitionHeader';
import CompetitionFilter from '@/pages/competitionPage/ui/CompetitionFilter';
import CompetitionList from '@/pages/competitionPage/ui/CompetitionList';
import { useCompetition } from '@/entities/competition/model/hooks';
import CompetitionPageSkeleton from '@/pages/competitionPage/ui/CompetitionPageSkeleton';
import NotStartedModal from '@/pages/competitionDetailPage/ui/NotStartedModal';
import EndedModal from '@/pages/competitionDetailPage/ui/EndedModal';
import { useNavigate } from 'react-router-dom';

type FilterType = 'all' | 'ongoing' | 'upcoming' | 'ended';

function CompetitionPageContent() {
  const [filter, setFilter] = useState<FilterType>('all');
  const [selectedCompetition, setSelectedCompetition] =
    useState<Competition | null>(null);
  const [selectedEndedCompetition, setSelectedEndedCompetition] =
    useState<Competition | null>(null);
  const { data } = useCompetition();
  const navigate = useNavigate();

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
    const now = Date.now();
    if (now < competition.startTime) {
      setSelectedCompetition(competition);
      return;
    }

    if (!competition.endTime || now <= competition.endTime) {
      navigate('/ranking');
      return;
    }

    // 종료된 대회인 경우 모달 표시
    setSelectedEndedCompetition(competition);
  };

  return (
    <main className="min-h-screen bg-gray-50" aria-label="대회 페이지">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <CompetitionHeader />

        <CompetitionFilter onFilterChange={setFilter} />

        <CompetitionList
          competitions={filteredCompetitions || []}
          onClick={handleCompetitionClick}
        />
      </div>

      {selectedCompetition && (
        <NotStartedModal
          competition={selectedCompetition}
          onClose={() => setSelectedCompetition(null)}
        />
      )}

      {selectedEndedCompetition && (
        <EndedModal
          competition={selectedEndedCompetition}
          onClose={() => setSelectedEndedCompetition(null)}
        />
      )}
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
