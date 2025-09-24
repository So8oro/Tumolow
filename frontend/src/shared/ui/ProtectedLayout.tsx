import { Outlet } from 'react-router-dom';
import Header from '@/widgets/header';
import { useMe } from '@/features/auth/api/me';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

function ProtectedLayout() {
  const navigate = useNavigate();
  const [countdown, setCountdown] = useState(3);
  // MeBootstrap에서 이미 useMe를 호출하므로 여기서는 데이터만 가져옴
  const { data: me, isLoading, error } = useMe({ suspense: false });

  useEffect(() => {
    // 로딩이 완료되고 사용자 데이터가 없으면 3초 후 리다이렉트
    if (!isLoading && !me) {
      console.warn(
        'ProtectedLayout: 사용자 정보가 없음, 3초 후 로그인 페이지로 이동',
      );

      // 카운트다운 시작
      const countdownTimer = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            clearInterval(countdownTimer);
            navigate('/login');
            toast.error('로그인 후 이용 가능합니다.');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(countdownTimer);
    }

    // 에러가 있어도 10초 후에만 리다이렉트 (네트워크 문제 고려)
    if (error && !isLoading) {
      console.warn(
        'ProtectedLayout: 사용자 정보 로드 실패, 10초 후 로그인 페이지로 이동:',
        error,
      );
      const timer = setTimeout(() => {
        navigate('/login');
        toast.error('로그인 후 이용 가능합니다.');
      }, 10000);

      return () => clearTimeout(timer);
    }
  }, [me, error, isLoading, navigate]);

  // 로딩 중이거나 에러가 있어도 UI 뼈대는 표시
  if (isLoading) {
    return (
      <div
        aria-label="protected-layout"
        className="bg-background relative flex h-full min-h-screen flex-col"
      >
        <Header />
        <div className="flex flex-1 items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-gray-900"></div>
            <p className="mt-2 text-gray-600">로딩 중...</p>
          </div>
        </div>
      </div>
    );
  }

  // 에러가 있어도 UI 뼈대 표시 (네트워크 문제일 수 있음)
  if (error) {
    return (
      <div
        aria-label="protected-layout"
        className="bg-background relative flex h-full min-h-screen flex-col"
      >
        <Header />
        <div className="flex flex-1 items-center justify-center">
          <div className="text-center">
            <div className="mb-4 text-yellow-600">
              <svg
                className="mx-auto h-12 w-12"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                />
              </svg>
            </div>
            <p className="mb-2 text-gray-600">
              네트워크 연결을 확인하고 있습니다...
            </p>
            <p className="text-sm text-gray-500">
              잠시 후 자동으로 로그인 페이지로 이동합니다.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // 사용자 데이터가 없으면 로그인 유도 화면 표시
  if (!me) {
    return (
      <div
        aria-label="protected-layout"
        className="bg-background relative flex h-full min-h-screen flex-col"
      >
        <Header />
        <div className="flex flex-1 items-center justify-center">
          <div className="text-center">
            <div className="mb-4 text-blue-600">
              <svg
                className="mx-auto h-12 w-12"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
            </div>
            <p className="mb-2 text-gray-600">로그인이 필요한 페이지입니다.</p>
            <p className="text-sm text-gray-500">
              {countdown}초 후 로그인 페이지로 이동합니다.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // 사용자 데이터가 있으면 정상적으로 페이지 표시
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
