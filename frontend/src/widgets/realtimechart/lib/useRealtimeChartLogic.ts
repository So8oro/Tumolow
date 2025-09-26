import { useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { paginateData, calculateTotalPages } from '@/shared/lib/stockUtils';
import type { StockDetail } from '@/widgets/realtimechart/model/realtimechartTypes';
import { useRealtimeChartStore } from '../model/useRealtimeChartStore';

interface UseRealtimeChartLogicProps {
  stocks: StockDetail[];
  itemsPerPage?: number;
}

export const useRealtimeChartLogic = ({
  stocks,
  itemsPerPage = 10,
}: UseRealtimeChartLogicProps) => {
  const navigate = useNavigate();
  const { selectedTab, currentPage, setCurrentPage } = useRealtimeChartStore();

  const totalPages = calculateTotalPages(stocks.length, itemsPerPage);
  const currentItems = paginateData(stocks, currentPage, itemsPerPage);

  const handleStockClick = useCallback(
    (stock: StockDetail) => {
      navigate(`/stockDetail/${stock.stockCode}`);
    },
    [navigate],
  );

  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page);
  }, [setCurrentPage]);

  return {
    currentPage,
    totalPages,
    currentItems,
    handleStockClick,
    handlePageChange,
  };
};
