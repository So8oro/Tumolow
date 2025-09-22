import { Copy } from "lucide-react";

interface AccountInfoProps {
  accountNumber: string;
  totalAssets: number;
  totalChange: number;
  totalChangePercent: number;
  isLoading?: boolean;
  className?: string;
}

function AccountInfo({ 
  accountNumber, 
  totalAssets, 
  totalChange, 
  totalChangePercent,
  isLoading = false,
  className = ""
}: AccountInfoProps) {
  const isProfit = totalChange >= 0;
  const changeColorClass = isProfit ? 'text-red-600' : 'text-blue-600';

  return (
    <div className={`mb-6 ${className}`}>
      <div className="flex items-center space-x-2 text-gray-600 mb-2">
        <span className="text-sm">투모로우 {accountNumber}</span>
        <button className="p-1 hover:bg-gray-100 rounded">
          <Copy className="w-4 h-4" />
        </button>
      </div>
      <div className="text-5xl font-bold text-gray-900 mb-4">
        {isLoading ? (
          <div className="h-16 w-64 animate-pulse rounded bg-gray-200" />
        ) : (
          `${totalAssets.toLocaleString()}원`
        )}
      </div>
      <div className={`text-lg font-medium ${changeColorClass}`}>
        {isLoading ? (
          <div className="h-6 w-48 animate-pulse rounded bg-gray-200" />
        ) : (
          `${isProfit ? '+' : ''}${totalChange.toLocaleString()}원 (${isProfit ? '+' : ''}${totalChangePercent.toFixed(1)}%) 오늘`
        )}
      </div>
    </div>
  );
}

export default AccountInfo;
