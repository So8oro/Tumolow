interface MenuItem {
  name: string;
  active: boolean;
}

interface MyPageSidebarProps {
  menuItems: MenuItem[];
  activeMenu: string;
  onMenuChange: (menu: string) => void;
}

function MyPageSidebar({ menuItems, activeMenu, onMenuChange }: MyPageSidebarProps) {
  return (
        <div className="w-64 bg-white border-r border-gray-200 min-h-screen flex-shrink-0" aria-label="마이페이지 사이드바">
      <div className="p-6">
        <nav className="space-y-2" aria-label="메뉴 네비게이션">
          {menuItems.map((item) => (
            <button
              key={item.name}
              onClick={() => onMenuChange(item.name)}
              aria-label={`${item.name} 탭`}
              className={`w-full text-left px-4 py-3 rounded-lg transition-colors text-base ${
                activeMenu === item.name
                  ? "bg-blue-50 text-blue-600 font-medium"
                  : "text-gray-700 hover:bg-gray-50"
              }`}
            >
              {item.name}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}

export default MyPageSidebar;
