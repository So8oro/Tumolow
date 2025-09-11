import { ChevronLeft, ChevronRight } from 'lucide-react';
import useSidebarStore from '../model/useSidebarStore';
import { toggleSidebar } from '../model';

function SidebarToggleButton() {
  const isOpen = useSidebarStore(s => s.isOpen);
  const Icon = isOpen ? ChevronLeft : ChevronRight;
  const label = isOpen ? '사이드바 접기' : '사이드바 펼치기';

  return (
    <button
      className="border-border flex h-12 w-120 items-center justify-center gap-2 hover:bg-blue-50"
      onClick={toggleSidebar}
      aria-label={label}
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}

export default SidebarToggleButton;
