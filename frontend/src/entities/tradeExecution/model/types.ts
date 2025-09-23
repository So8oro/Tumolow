/**
 * 체결 정보 타입 정의
 */
export interface TradeExecution {
  execId: number;
  orderId: number;
  stockCode: string;
  execPrice: number;
  execQty: number;
  execTotPrice: number;
  execTime: number;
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
