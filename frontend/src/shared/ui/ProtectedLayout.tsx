import { Outlet } from 'react-router-dom';
import Header from '@/widgets/header';
import { useMe } from '@/features/auth/api/me';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

function ProtectedLayout() {
  const navigate = useNavigate();
  const { data: me, isLoading, error } = useMe();

  useEffect(() => {
    if (error && !isLoading) {
      navigate('/login');
      toast.error('로그인 후 이용 가능합니다.');
    }
  }, [error, isLoading, navigate]);

  if (isLoading) {
    return (
      <div
        aria-label="protected-layout"
        className="bg-background relative flex h-full min-h-screen flex-col"
      >
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
            <p className="mt-2 text-gray-600">로딩 중...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!me) {
    return null; // 리다이렉트가 진행 중
  }

  return (
    <div
      aria-label="protected-layout"
      className="bg-background relative flex h-full min-h-screen flex-col"
    >
      <Header />
      <Outlet />
    </div>
  );
}

export default ProtectedLayout;
