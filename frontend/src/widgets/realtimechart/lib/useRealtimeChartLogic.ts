import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { paginateData, calculateTotalPages } from '@/shared/lib/stockUtils';
import type { StockDetail } from '@/widgets/realtimechart/model/realtimechartTypes';

interface UseRealtimeChartLogicProps {
  stocks: StockDetail[];
  itemsPerPage?: number;
}

export const useRealtimeChartLogic = ({ 
  stocks, 
  itemsPerPage = 10 
}: UseRealtimeChartLogicProps) => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);

  // 폴링으로 인한 데이터 변경 시에도 현재 페이지 유지
  // useEffect(() => {
  //   setCurrentPage(1);
  // }, [stocks]);

  const totalPages = calculateTotalPages(stocks.length, itemsPerPage);
  const currentItems = paginateData(stocks, currentPage, itemsPerPage);

  const handleStockClick = useCallback((stock: StockDetail) => {
    navigate(`/stockDetail/${stock.stockCode}`);
  }, [navigate]);

  const handleFavoriteClick = useCallback((stock: StockDetail) => {
    // 즐겨찾기 기능 구현
    console.log('즐겨찾기 추가:', stock.name);
  }, []);

  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page);
  }, []);

  return {
    currentPage,
    totalPages,
    currentItems,
    handleStockClick,
    handleFavoriteClick,
    handlePageChange,
  };
};

