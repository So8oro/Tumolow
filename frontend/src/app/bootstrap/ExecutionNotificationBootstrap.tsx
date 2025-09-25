import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useExecutionNotification } from '@/features/executionNotification/hooks/useExecutionNotification';
import useUserStore from '@/entities/user/model/useUserStore';
import { toast } from 'sonner';
import { getLogo } from '@/shared/lib/logoLoader';
import { useNavigate } from 'react-router-dom';

/**
 * 체결통보 SSE 구독 부트스트랩 컴포넌트
 * 로그인된 사용자에게만 체결통보를 구독합니다.
 */
const ExecutionNotificationBootstrap = () => {
  const { userId } = useUserStore();
  const isLoggedIn = userId > 0;
  const { notifications, isLoading, error } =
    useExecutionNotification(isLoggedIn);
  const lastNotificationId = useRef<number | null>(null);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // 체결통보 수신 시 토스트 알림 표시
  useEffect(() => {
    if (notifications.length > 0) {
      const latestNotification = notifications[0];

      // 새로운 체결통보인지 확인 (중복 토스트 방지)
      if (lastNotificationId.current !== latestNotification.execId) {
        // 체결통보 커스텀 토스트 알림
        toast.custom(
          id => (
            <div
              className="w-60 cursor-pointer rounded-lg border border-gray-300 bg-white p-4 shadow-lg transition-shadow hover:shadow-xl"
              onClick={() => {
                toast.dismiss(id);
                navigate('/my');
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <img
                    src={getLogo(latestNotification.stockCode)}
                    alt={`${latestNotification.stockName} 로고`}
                    className="h-6 w-6 rounded-full"
                    onError={e => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                  <span className="font-semibold text-green-600">
                    체결 완료
                  </span>
                </div>
                <button
                  onClick={e => {
                    e.stopPropagation();
                    toast.dismiss(id);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
              <div className="mt-2 flex flex-col gap-2 text-sm text-gray-700">
                <div className="flex items-center gap-2">
                  <span>{latestNotification.stockName}</span>
                  <span>
                    ({latestNotification.execPrice.toLocaleString()}원)
                  </span>
                </div>
                <div>
                  총액: {latestNotification.execTotPrice.toLocaleString()}원(
                  {latestNotification.execQty.toLocaleString()}주)
                </div>
                <div className="text-xs text-gray-500">
                  {new Date(latestNotification.execTime).toLocaleTimeString()}
                </div>
                <div className="text-center text-xs font-medium text-gray-400">
                  클릭하면 자세히 볼 수 있습니다
                </div>
              </div>
            </div>
          ),
          {
            duration: 5000,
          },
        );

        lastNotificationId.current = latestNotification.execId;
        
        // 체결 알림 수신 시 관련 쿼리 갱신
        queryClient.invalidateQueries({ queryKey: ['cashBalance'] });
        queryClient.invalidateQueries({ queryKey: ['holdings'] });
        queryClient.invalidateQueries({ queryKey: ['orders'] });
      }
    }
  }, [notifications, isLoggedIn, queryClient]);

  // 에러 처리
  useEffect(() => {
    if (error && isLoggedIn) {
      toast.error('체결통보 연결에 문제가 발생했습니다.');
    }
  }, [error, isLoggedIn]);

  return null; // 이 컴포넌트는 UI를 렌더링하지 않고 백그라운드에서 동작
};

export default ExecutionNotificationBootstrap;
