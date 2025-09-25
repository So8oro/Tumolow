/**
 * 체결 정보 타입 정의
 */
export interface TradeExecution {
  stockCode: string; // 종목코드
  price: number; // 현재가
  high: number; // 고가
  low: number; // 저가
  open: number; // 시가
  standard: number; // 기준가
  change: number; // 전일대비
  changeRate: number; // 등락률(%)
  volume: number; // 거래량
  amount: number; // 거래대금
  baseTime: number; // 기준 시각(타임스탬프)
}

/**
 * 체결 정보 컴포넌트 Props
 */
export interface TradeExecutionProps {
  stockCode: string;
  basePrice?: number;
  className?: string;
  maxHeight?: string;
}

/**
 * 체결 정보 행 컴포넌트 Props
 */
export interface TradeExecutionRowProps {
  execution: TradeExecution;
  basePrice?: number;
  className?: string;
}

/**
 * 체결 정보 컨테이너 컴포넌트 Props
 */
export interface TradeExecutionContainerProps {
  stockCode: string;
  basePrice?: number;
  className?: string;
  maxHeight?: string;
}
