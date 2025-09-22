import { Outlet } from 'react-router-dom';
import Header from '@/widgets/header';
import Sidebar from '@/widgets/sidebar';
import useSidebarStore from '@/widgets/sidebar/model/useSidebarStore';

function MainLayout() {
  const sidebarState = useSidebarStore(s => s.sidebarState);
  const isSidebarOpen = sidebarState !== 'closed';

  // 사이드바 콘텐츠가 열릴 때는 버튼(28px) + 콘텐츠(400px) = 428px
  const getMarginRight = () => {
    if (!isSidebarOpen) return 'mr-0';
    // 사이드바 콘텐츠가 열릴 때 마이페이지가 428px만큼 줄어들도록
    return 'mr-[428px]';
  };

  return (
    <div className="bg-background relative h-full min-h-screen w-full">
      <div className={`flex h-full flex-col transition-all duration-300 ${getMarginRight()}`}>
        <Header />
        <Outlet />
      </div>
      <Sidebar />
    </div>
  );
}

export default MainLayout;
