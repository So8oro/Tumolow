import React from 'react';
import { Table } from '@/shared/ui/Table';
import { TradeExecution as TradeExecutionType } from '@/entities/tradeExecution/model/types';
import {
  TRADE_EXECUTION_COLUMNS,
  convertExecutionsToTableData,
} from '@/entities/tradeExecution/lib/tradeExecutionUtils';

interface TradeExecutionTableProps {
  executions: TradeExecutionType[];
  isLoading?: boolean;
  basePrice?: number;
  className?: string;
}

/**
 * 체결 정보 테이블 컴포넌트
 */
const TradeExecutionTable: React.FC<TradeExecutionTableProps> = ({
  executions,
  isLoading = false,
  basePrice = 80000,
  className = '',
}) => {
  const tableData = convertExecutionsToTableData(executions, basePrice);

  return (
    <Table
      columns={TRADE_EXECUTION_COLUMNS}
      data={tableData}
      isLoading={isLoading}
      className={className}
      emptyMessage="체결 정보가 없습니다."
      loadingMessage="체결 정보를 불러오는 중..."
    />
  );
};

export default TradeExecutionTable;
