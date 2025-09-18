import { useState } from "react";
import MyPageSidebar from "./ui/MyPageSidebar";
import AssetsTab from "./ui/AssetsTab";
import { mockMenuItems } from "./model/mockData";

function MyPage() {
  const [activeMenu, setActiveMenu] = useState("자산");

  const menuItems = mockMenuItems;

  const renderContent = () => {
    switch (activeMenu) {
      case "자산":
        return <AssetsTab />;
      case "거래내역":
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
      default:
        return <AssetsTab />;
    }
  };

  return (
    <div className="h-screen bg-gray-50">
      <div className="flex h-full">
        <MyPageSidebar 
          menuItems={menuItems}
          activeMenu={activeMenu}
          onMenuChange={setActiveMenu}
        />
        
        <div className="flex-1 px-8 py-6 pr-24 sm:pr-28 lg:pr-32 overflow-y-auto">
          <div className="max-w-6xl mx-auto">
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  );
}

export default MyPage;
