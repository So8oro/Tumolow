import React, { useState } from 'react';
import OrderForm from '@/widgets/order/ui/OrderForm';
import OrderHistory from '@/widgets/order/ui/OrderHistory';

interface OrderContainerProps {
  stockCode: string;
  currentPrice?: number;
  onOrderSuccess?: (order: any) => void;
  className?: string;
}

type TabType = 'order' | 'history';

const OrderContainer: React.FC<OrderContainerProps> = ({
  stockCode,
  currentPrice = 0,
  onOrderSuccess,
  className = '',
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('order');

  const tabs = [
    { id: 'order' as TabType, label: '주문하기' },
    { id: 'history' as TabType, label: '주문내역' },
  ];

  return (
    <div
      className={`flex h-full flex-col rounded-xl border border-gray-200 bg-white shadow-sm ${className}`}
    >
      {/* 탭 헤더 */}
      <div className="border-b border-gray-100">
        <div className="flex">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'border-b-2 border-[#F04452] bg-red-50 text-[#F04452]'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 탭 컨텐츠 */}
      <div className="min-h-0 flex-1">
        {activeTab === 'order' && (
          <OrderForm
            stockCode={stockCode}
            currentPrice={currentPrice}
            onOrderSuccess={onOrderSuccess}
            className="border-0 shadow-none"
          />
        )}
        {activeTab === 'history' && (
          <OrderHistory
            stockCode={stockCode}
            className="border-0 shadow-none"
          />
        )}
      </div>
    </div>
  );
};

export default OrderContainer;
