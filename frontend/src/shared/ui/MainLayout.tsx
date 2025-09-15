import { Outlet } from 'react-router-dom';
import Header from '@/widgets/header';
import Sidebar from '@/widgets/sidebar';

function MainLayout() {
  return (
    <div className="bg-background relative flex h-full min-h-screen flex-col">
      <Header />
      <Outlet />
      <Sidebar />
    </div>
  );
}

export default MainLayout;
