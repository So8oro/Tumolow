export default function TransactionsTab() {
  return (
    <div className="w-full" aria-label="거래내역 탭 콘텐츠">
      <div className="bg-white rounded-2xl p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">거래내역</h3>
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">거래내역이 없습니다.</div>
        </div>
      </div>
    </div>
  );
}
