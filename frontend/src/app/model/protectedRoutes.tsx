import { AppRoutes, Route } from '@/app/model/routes';

const protectedRoutes: readonly Route[] = [];

export const protectedAppRoutes: AppRoutes = Object.freeze({
  protected: protectedRoutes,
});
