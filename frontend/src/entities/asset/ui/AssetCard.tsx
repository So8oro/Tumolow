import { ReactNode } from 'react';

interface AssetCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  iconBgColor?: string;
  isLoading?: boolean;
  className?: string;
}

function AssetCard({ 
  title, 
  value, 
  icon, 
  iconBgColor = "bg-gray-500",
  isLoading = false,
  className = ""
}: AssetCardProps) {
  return (
    <div className={`flex items-center justify-between p-4 bg-gray-50 rounded-xl ${className}`}>
      <div className="flex items-center space-x-3">
        <div className={`w-8 h-8 ${iconBgColor} rounded-lg flex items-center justify-center`}>
          {icon}
        </div>
        <div>
          <div className="font-medium text-gray-900">{title}</div>
          <div className="text-2xl font-bold text-gray-900">
            {isLoading ? (
              <div className="h-8 w-24 animate-pulse rounded bg-gray-200" />
            ) : (
              typeof value === 'number' ? value.toLocaleString() : value
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AssetCard;
