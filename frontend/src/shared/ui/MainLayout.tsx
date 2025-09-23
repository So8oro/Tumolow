import { Outlet } from 'react-router-dom';
import Header from '@/widgets/header';
import Sidebar from '@/widgets/sidebar';

function MainLayout() {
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
