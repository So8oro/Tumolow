import { useParams, useNavigate } from 'react-router-dom';
import { Suspense, useEffect } from 'react';
import {
  useCompetitionDetail,
  getCompetitionStatus,
} from '@/entities/competition/model/hooks';
import CompetitionDetailContent from '@/pages/competitionDetailPage/ui/CompetitionDetailContent';
import CompetitionDetailSkeleton from '@/pages/competitionDetailPage/ui/CompetitionDetailSkeleton';
import NotStartedModal from '@/pages/competitionDetailPage/ui/NotStartedModal';
import { CompetitionStatus } from '@/entities/competition/model/response';

function CompetitionDetailPageContent() {
  const { competitionId } = useParams<{ competitionId: string }>();
  const navigate = useNavigate();

  const { data } = useCompetitionDetail(Number(competitionId));

  if (!data) {
    return (
      <main
        aria-label="대회 상세 페이지"
        className="flex min-h-screen items-center justify-center bg-gray-50"
      >
        <div className="text-center">
          <h1 className="mb-4 text-2xl font-bold text-gray-900">
            대회를 찾을 수 없습니다
          </h1>
          <button
            onClick={() => navigate('/competition')}
            className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            대회 목록으로 돌아가기
          </button>
        </div>
      </main>
    );
  }

  const status: CompetitionStatus = getCompetitionStatus(
    data.startTime,
    data.endTime,
  );

  // 아직 시작하지 않은 대회
  if (status === 'not_started') {
    return <NotStartedModal competition={data} />;
  }

  // 진행중인 대회 - 랭킹 페이지로 리다이렉트
  if (status === 'in_progress') {
    useEffect(() => {
      navigate('/ranking');
    }, [navigate]);
    return null;
  }

  // 완료된 대회 - 상세 정보 표시
  return <CompetitionDetailContent competition={data} />;
}

export default function CompetitionDetailPage() {
  return (
    <Suspense fallback={<CompetitionDetailSkeleton />}>
      <CompetitionDetailPageContent />
    </Suspense>
  );
}
