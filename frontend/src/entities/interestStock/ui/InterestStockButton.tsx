import React from 'react';
import { useInterestStock } from '@/entities/interestStock/model/hooks';
import InterestHeart from '@/entities/interestStock/ui/InterestHeart';
import { useDeleteInterestStock } from '@/features/deleteInterestStock/api/hooks';
import { usePostInterestStock } from '@/features/postInterestStock/api/hooks';
import { getCompanyName } from '@/entities/stock/model/masterFile';
import useUserStore from '@/entities/user/model/useUserStore';

interface InterestStockButtonProps {
  stockCode: string;
  stockName?: string;
  className?: string;
}

/**
 * 관심주식 버튼 컴포넌트
 * - 로그인 상태 확인
 * - 관심주식 데이터 가져오기
 * - InterestHeart 렌더링
 */
function InterestStockButton({
  stockCode,
  stockName,
  className,
}: InterestStockButtonProps) {
  const nickname = useUserStore(state => state.nickname);
  const { data } = useInterestStock();
  const { mutate: deleteInterestStock } = useDeleteInterestStock();
  const { mutate: postInterestStock } = usePostInterestStock();

  // 닉네임이 없으면 null 반환 (로그인하지 않은 사용자)
  if (nickname === '' || !nickname.trim()) {
    return null;
  }

  // 관심주식 여부 확인
  const isInterestStock =
    data?.Out.some(stock => stock.stockCode === stockCode) || false;

  // 주식명 결정 (props로 받거나 stockCode로 조회)
  const finalStockName = stockName || getCompanyName(stockCode);

  return (
    <InterestHeart
      className={className}
      stockName={finalStockName}
      isInterestStock={isInterestStock}
      onClick={
        isInterestStock
          ? () => deleteInterestStock(stockCode)
          : () => postInterestStock(stockCode)
      }
    />
  );
}

export default InterestStockButton;
