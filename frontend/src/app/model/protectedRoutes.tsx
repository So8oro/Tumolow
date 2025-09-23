import { AppRoutes, Route } from '@/app/model/routes';
import MyPage from '@/pages/myPage/page/index';

const protectedRoutes: readonly Route[] = [
  { path: '/my', element: <MyPage />, label: 'my-page' },
];

export const protectedAppRoutes: AppRoutes = Object.freeze({
  protected: protectedRoutes,
});
