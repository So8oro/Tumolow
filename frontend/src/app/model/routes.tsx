import LoginPage from '@/pages/loginPage/page/index';
import HomePage from '@/pages/homePage/page/index';
import StockDetailPage from '@/pages/stockDetailPage/page/index';
import MyPage from '@/pages/myPage/page/index';
import CompetitionPage from '@/pages/competitionPage/page';
import CompetitionDetailPage from '@/pages/competitionDetailPage/page/index';
import RankingPage from '@/pages/rankingPage/page/index';
export interface Route {
  path: string;
  element: React.ReactNode;
  label: string;
}

export interface AppRoutes {
  [layoutName: string]: readonly Route[];
}

const mainLayoutRoutes: readonly Route[] = [
  { path: '/', element: <HomePage />, label: 'home-page' },
  { path: '/login', element: <LoginPage />, label: 'login-page' },
  {
    path: '/stockDetail/:stockCode',
    element: <StockDetailPage />,
    label: '주식 상세 페이지',
  },
  {
    path: '/competition',
    element: <CompetitionPage />,
    label: '대회 페이지',
  },
  {
    path: '/competition/:competitionId',
    element: <CompetitionDetailPage />,
    label: '대회 상세 페이지',
  },
  {
    path: '/ranking',
    element: <RankingPage />,
    label: '현재 랭킹 페이지',
  },
  { path: '/my', element: <MyPage />, label: 'my-page' },
];

const appRoutes: AppRoutes = Object.freeze({ mainLayout: mainLayoutRoutes });

export { appRoutes, mainLayoutRoutes };
