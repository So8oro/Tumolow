import { useInterestStock } from '@/entities/interestStock/model/hooks';
import SidebarStock from '@/widgets/sidebar/ui/SidebarStock';
import { InterestStockData } from '@/entities/interestStock/model/response';
import { SidebarStockData } from '@/widgets/sidebar/model/constants';
import { getCompanyName } from '@/entities/stock/model/masterFile';
import InterestHeart from '@/entities/interestStock/ui/InterestHeart';
import { useDeleteInterestStock } from '@/features/deleteInterestStock/api/hooks';
import { SidebarContentLabel } from '@/widgets/sidebar/model/useSidebarStore';
import useUserStore from '@/entities/user/model/useUserStore';
import LoginPrompt from '@/shared/ui/LoginPrompt';

function InterestSidebarContent() {
  const nickname = useUserStore(state => state.nickname);
  if (nickname === '') {
    return (
      <LoginPrompt
        title="로그인이 필요합니다"
        description="관심 종목을 확인하려면 로그인해주세요."
        className="h-full bg-[#F6F7F9]"
      />
    );
  }
  const { data } = useInterestStock();

  const interestStockData: SidebarStockData[] =
    data?.Out?.map((stock: InterestStockData) => {
      return {
        stockCode: stock.stockCode,
        stockName: getCompanyName(stock.stockCode),
        stockPrice: Math.abs(stock.price),
        stockChange: Math.abs(stock.change),
        stockChangeRate: Math.abs(stock.changeRate).toFixed(1),
        isDown: stock.change < 0,
      };
    }) || [];
  const { mutate: deleteInterestStock } = useDeleteInterestStock();

  return (
    <div
      role="region"
      aria-label={`${SidebarContentLabel.interest}`}
      className="h-full space-y-1 bg-[#F6F7F9] p-4"
    >
      <div className="mb-6 flex items-center gap-3 border-b border-gray-200 pb-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-r from-pink-500 to-rose-500">
          <svg
            className="h-5 w-5 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
            />
          </svg>
        </div>
        <div className="flex-1">
          <h2 className="text-lg font-semibold text-gray-800">관심 종목</h2>
          <p className="text-sm text-gray-500">관심 그룹에 담아보세요</p>
        </div>
      </div>

      <div aria-label="관심 종목 리스트">
        {interestStockData.length > 0 ? (
          interestStockData.map((stock: SidebarStockData) => (
            <div
              key={stock.stockCode}
              className="flex items-center justify-between gap-3"
            >
              <SidebarStock sidebarStockData={stock} />
              <InterestHeart
                stockName={getCompanyName(stock.stockCode)}
                className="h-6 w-6"
                isInterestStock={true}
                onClick={() => deleteInterestStock(stock.stockCode)}
              />
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
              <svg
                className="h-8 w-8 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                />
              </svg>
            </div>
            <h3 className="mb-2 text-lg font-medium text-gray-700">
              관심 종목이 없습니다
            </h3>
            <p className="text-sm text-gray-500">
              주식을 검색해서 관심 종목으로 추가해보세요
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default InterestSidebarContent;
