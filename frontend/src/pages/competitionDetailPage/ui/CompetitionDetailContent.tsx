import { CompetitionDetailResponse } from '@/entities/competition/model/response';
import CompetitionDetailHeader from '@/pages/competitionDetailPage/ui/CompetitionDetailHeader';
import CompetitionDetailRanking from '@/pages/competitionDetailPage/ui/CompetitionDetailRanking';

interface CompetitionDetailContentProps {
  competition: CompetitionDetailResponse;
}

function CompetitionDetailContent({
  competition,
}: CompetitionDetailContentProps) {
  return (
    <main className="min-h-screen bg-gray-50" aria-label="대회 상세 페이지">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <CompetitionDetailHeader competition={competition} />
        <CompetitionDetailRanking
          rankings={competition.Out}
          myRanking={competition.my}
          baseTime={competition.baseTime}
        />
      </div>
    </main>
  );
}

export default CompetitionDetailContent;
