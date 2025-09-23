import { useState, useEffect } from 'react';

interface UseRealtimeClockOptions {
  updateInterval?: number; // 밀리초
}

interface UseRealtimeClockReturn {
  currentTime: Date;
}

/**
 * 실시간 시계를 관리하는 훅
 */
export const useRealtimeClock = (
  options: UseRealtimeClockOptions = {},
): UseRealtimeClockReturn => {
  const { updateInterval = 1000 } = options;
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, updateInterval);

    return () => clearInterval(timer);
  }, [updateInterval]);

  return {
    currentTime,
  };
};
