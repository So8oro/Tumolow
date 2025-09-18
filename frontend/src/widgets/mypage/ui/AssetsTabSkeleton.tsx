import { Copy } from "lucide-react";

function AssetsTabSkeleton() {
  return (
    <div
      className="w-full"
      aria-label="자산 탭 스켈레톤"
      role="status"
    >
      {/* 자산 정보 스켈레톤 - AssetsTabContent와 동일한 구조 */}
      <div className="mb-6">
        <div className="flex items-center space-x-2 text-gray-600 mb-2">
          <span className="text-sm">투모로우 177-01-075884</span>
          <button className="p-1 hover:bg-gray-100 rounded">
            <Copy className="w-4 h-4" />
          </button>
        </div>
        <div className="text-5xl font-bold text-gray-900 mb-4">
          <div className="h-16 w-64 animate-pulse rounded bg-gray-200" />
        </div>
        <div className="text-lg font-medium">
          <div className="h-6 w-48 animate-pulse rounded bg-gray-200" />
        </div>
      </div>

      {/* 보유 자산 스켈레톤 - AssetsTabContent와 동일한 구조 */}
      <div className="bg-white rounded-2xl p-6 mb-6 border border-gray-200">
        <h2 className="text-lg font-bold text-gray-900 mb-4">보유 자산</h2>
        <div className="grid grid-cols-2 gap-6">
          {/* 주식 스켈레톤 */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center">
                <span className="text-white text-xs font-bold">📈</span>
              </div>
              <div>
                <div className="font-medium text-gray-900">보유주식</div>
                <div className="text-2xl font-bold text-gray-900">
                  <div className="h-8 w-24 animate-pulse rounded bg-gray-200" />
                </div>
              </div>
            </div>
          </div>

          {/* 예수금 스켈레톤 */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                <span className="text-white text-xs font-bold">💰</span>
              </div>
              <div>
                <div className="font-medium text-gray-900">예수금</div>
                <div className="text-2xl font-bold text-gray-900">
                  <div className="h-8 w-20 animate-pulse rounded bg-gray-200" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 보유 종목 스켈레톤 - AssetsTabContent와 동일한 구조 */}
      <div className="bg-white rounded-2xl p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">보유 종목</h3>
        <div className="space-y-3">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-lg bg-gray-200 animate-pulse" />
                <div>
                  <div className="h-4 w-20 mb-2 animate-pulse rounded bg-gray-200" />
                  <div className="h-3 w-12 animate-pulse rounded bg-gray-200" />
                </div>
              </div>
              <div className="text-right">
                <div className="h-4 w-16 mb-2 animate-pulse rounded bg-gray-200" />
                <div className="h-3 w-20 animate-pulse rounded bg-gray-200" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default AssetsTabSkeleton;