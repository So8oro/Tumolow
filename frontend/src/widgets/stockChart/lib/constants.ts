import { TimeframeOption } from '@/widgets/stockChart/ui/TimeframeSelector';

/**
 * 차트 타임프레임 옵션들
 */
export const TIMEFRAME_OPTIONS: TimeframeOption[] = [
  { key: '1min', label: '1분' },
  { key: 'day', label: '1일' },
  { key: 'week', label: '1주' },
  { key: 'month', label: '1달' },
];

/**
 * 차트 관련 상수들
 */
export const CHART_CONSTANTS = {
  DEFAULT_TITLE: '차트',
  OVERLAY_MESSAGE: {
    TITLE: '실시간 차트 서비스 안내',
    DESCRIPTION:
      'API 유량 제한으로 인해\n실시간 차트 제공이 어려운 점\n양해부탁드립니다',
    SUB_DESCRIPTION: '현재 정적 차트 데이터로 표시됩니다',
  },
} as const;
