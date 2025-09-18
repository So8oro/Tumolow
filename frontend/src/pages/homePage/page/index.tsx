import { useNavigate } from 'react-router-dom';
import RealtimeChart from '@/widgets/realtimechart';

function HomePage() {
  const navigate = useNavigate();
  return (
    <main
      aria-label="home-page"
      className="bg-gray-50 relative flex w-full flex-col items-start justify-start gap-6 p-6 min-h-screen"
    >
      <RealtimeChart />
    </main>
  );
}

export default HomePage;
