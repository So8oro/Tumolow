import { useNavigate } from 'react-router-dom';
import RealtimeChart from '@/widgets/realtimechart';
import ContestBanner from '@/widgets/contestBanner';

function HomePage() {
  const navigate = useNavigate();
  return (
    <main
      aria-label="home-page"
      className="bg-gray-50 relative flex w-full flex-col items-start justify-start gap-6 p-6 h-[calc(100vh-4rem)]"
    >
      {/* 실시간 차트와 모의투자대회 배너를 나란히 배치 */}
      <div className="w-full flex flex-col lg:flex-row gap-6 pr-24">
        <RealtimeChart />
        <ContestBanner />
      </div>
    </main>
  );
}

export default HomePage;
