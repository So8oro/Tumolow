import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { paginateData, calculateTotalPages } from '@/shared/lib/stockUtils';
import type { StockDetail } from '@/widgets/realtimechart/model/realtimechartTypes';

interface UseRealtimeChartLogicProps {
  stocks: StockDetail[];
  selectedTab: string;
  itemsPerPage?: number;
}

export const useRealtimeChartLogic = ({ 
  stocks, 
  selectedTab,
  itemsPerPage = 10 
}: UseRealtimeChartLogicProps) => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);

  // 탭이 변경될 때 페이지를 1로 리셋
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedTab]);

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

