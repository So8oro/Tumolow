import { useNavigate } from 'react-router-dom';
import { get } from '@/shared/api/api';

function HomePage() {
  const navigate = useNavigate();
  return (
    <main
      aria-label="home-page"
      className="bg-background relative flex h-full max-h-screen w-full items-center justify-around gap-4 overflow-hidden px-20 py-16"
    >
      <button onClick={() => navigate('/stockDetail/100090')}>
        주식 상세 페이지로 이동
      </button>
      <button onClick={() => get('/api/users/me')}>users/me 테스트</button>
      <button onClick={() => get('/api/stocks/A005930/candle')}>
        A005930/candle 테스트
      </button>
    </main>
  );
}

export default HomePage;
