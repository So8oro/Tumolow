import { Outlet } from 'react-router-dom';
import Header from '@/widgets/header';
import Sidebar from '@/widgets/sidebar';

function MainLayout() {
  return (
    <div className="bg-background relative flex h-full min-h-screen w-full">
      <div className="flex h-full w-full flex-col">
        <Header />
        <Outlet />
      </div>
      <Sidebar />
    </div>
  );
}

export default MainLayout;
