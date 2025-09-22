import { ReactNode } from "react";

interface MyPageSidebarProps {
  children: ReactNode;
}

export default function MyPageSidebar({ children }: MyPageSidebarProps) {
  return (
    <div className="w-64 bg-white border-r border-gray-200 min-h-screen flex-shrink-0" aria-label="마이페이지 사이드바">
      <div className="p-6">
        {children}
      </div>
    </div>
  );
}
