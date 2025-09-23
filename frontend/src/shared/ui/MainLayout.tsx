import { Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Header from '@/widgets/header';
import Sidebar from '@/widgets/sidebar';
import useSidebarStore from '@/widgets/sidebar/model/useSidebarStore';

function MainLayout() {
  const location = useLocation();

  // 페이지 변경 시 사이드바 닫기
  useEffect(() => {
    const closeSidebar = useSidebarStore.getState().toggleSidebarState;
    if (useSidebarStore.getState().sidebarState !== 'closed') {
      closeSidebar();
    }
  }, [location.pathname]);

  return (
    <div className="bg-background relative h-full min-h-screen w-full">
      <div className={`flex h-full flex-col transition-all duration-300`}>
        <Header />
        <Outlet />
      </div>
      <Sidebar />
    </div>
  );
}

export default MainLayout;
