function RealtimeChartSkeleton() {
  return (
    <article aria-label="실시간차트콘텐츠" className="w-full h-full flex flex-col">
      {/* 테이블 */}
      <div className="flex-1 block overflow-x-auto overflow-y-auto">
        <table className="w-full table-fixed min-w-[600px]" aria-label="주식 데이터">
          <colgroup>
            <col style={{ width: '54%' }} />
            <col style={{ width: '23%' }} />
            <col style={{ width: '23%' }} />
          </colgroup>
          <thead>
            <tr className="border-b border-gray-100">
              <th className="text-left py-4 px-3 text-xs font-semibold text-gray-600">
                <div className="h-3 w-8 animate-pulse rounded bg-gray-200" />
              </th>
              <th className="text-right py-4 px-3 text-xs font-semibold text-gray-600">
                <div className="h-3 w-12 animate-pulse rounded bg-gray-200 ml-auto" />
              </th>
              <th className="text-right py-4 px-3 text-xs font-semibold text-gray-600">
                <div className="h-3 w-16 animate-pulse rounded bg-gray-200 ml-auto" />
              </th>
            </tr>
          </thead>
          <tbody>
            {[...Array(10)].map((_, index) => (
              <tr 
                key={index}
                className="hover:bg-gray-50 transition-colors border-b border-gray-50"
              >
                {/* 종목명 */}
                <td className="py-3 px-3">
                  <div className="flex items-center space-x-2">
                    {/* 종목 즐겨찾기 버튼 */}
                    <div className="w-3.5 h-3.5 animate-pulse rounded bg-gray-200" />
                    {/* 순위 */}
                    <div className="h-3 w-5 animate-pulse rounded bg-gray-200" />
                    {/* 종목 아이콘 */}
                    <div className="w-6 h-6 animate-pulse rounded-md bg-gray-200" />
                    {/* 종목명 */}
                    <div className="h-4 w-20 animate-pulse rounded bg-gray-200" />
                  </div>
                </td>
                {/* 현재가 */}
                <td className="text-right py-4 px-3">
                  <div className="h-4 w-16 animate-pulse rounded bg-gray-200 ml-auto" />
                </td>
                {/* 등락률 */}
                <td className="text-right py-4 px-3">
                  <div className="h-4 w-12 animate-pulse rounded bg-gray-200 ml-auto" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 페이지네이션 */}
      <div className="flex justify-center items-center space-x-1 py-2 border-t border-gray-100 flex-shrink-0">
        {/* 이전 버튼 */}
        <div className="w-7 h-7 animate-pulse rounded-md bg-gray-200" />
        
        {/* 페이지 번호들 */}
        {[...Array(5)].map((_, index) => (
          <div key={index} className="w-7 h-7 animate-pulse rounded-md bg-gray-200" />
        ))}

        {/* 다음 버튼 */}
        <div className="w-7 h-7 animate-pulse rounded-md bg-gray-200" />
      </div>
    </article>
  );
}

export default RealtimeChartSkeleton;
