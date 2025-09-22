export interface TradeExecution {
  execId: number;
  orderId: number;
  stockCode: string;
  execPrice: number;
  execQty: number;
  execTotPrice: number;
  execTime: number;
}

export interface TradeExecutionProps {
  stockCode: string;
  basePrice?: number;
  className?: string;
  maxHeight?: string;
  showTabs?: boolean;
  refreshInterval?: number;
}

export interface TradeExecutionRowProps {
  execution: TradeExecution;
  basePrice?: number;
  className?: string;
}

export interface TradeExecutionContainerProps {
  stockCode: string;
  basePrice?: number;
  className?: string;
  maxHeight?: string;
  showTabs?: boolean;
  refreshInterval?: number;
}
