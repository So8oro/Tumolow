import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { paginateData, calculateTotalPages } from '@/shared/lib/stockUtils';
import type { StockDetail } from '@/widgets/realtimechart/model/realtimechartTypes';
import { usePostInterestStock } from '@/features/postInterestStock/api/hooks';
import { useDeleteInterestStock } from '@/features/deleteInterestStock/api/hooks';
import { useInterestStock } from '@/entities/interestStock/model/hooks';
import { toast } from 'sonner';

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

  // 관심 종목 관련 훅들
  const { data: interestStockData } = useInterestStock();
  const { mutate: postInterestStock } = usePostInterestStock();
  const { mutate: deleteInterestStock } = useDeleteInterestStock();

  // 관심 종목 목록에서 stockCode만 추출
  const interestStockCodes = interestStockData?.Out?.map(stock => stock.stockCode) || [];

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
    const isInterestStock = interestStockCodes.includes(stock.stockCode);
    
    if (isInterestStock) {
      // 관심 종목에서 제거
      deleteInterestStock(stock.stockCode, {
        onSuccess: () => {
          toast.success(`${stock.name || stock.stockCode}을(를) 관심 종목에서 제거했습니다.`);
        },
        onError: () => {
          toast.error('관심 종목 제거에 실패했습니다.');
        }
      });
    } else {
      // 관심 종목에 추가
      postInterestStock(stock.stockCode, {
        onSuccess: () => {
          toast.success(`${stock.name || stock.stockCode}을(를) 관심 종목에 추가했습니다.`);
        },
        onError: () => {
          toast.error('관심 종목 추가에 실패했습니다.');
        }
      });
    }
  }, [interestStockCodes, postInterestStock, deleteInterestStock]);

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
    interestStockCodes,
  };
};

