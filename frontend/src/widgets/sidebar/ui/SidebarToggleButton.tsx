import { ChevronLeft, ChevronRight } from 'lucide-react';
import useSidebarStore from '@/widgets/sidebar/model/useSidebarStore';

function SidebarToggleButton() {
  const isOpen = useSidebarStore(s => s.sidebarState !== 'closed');
  const Icon = isOpen ? ChevronLeft : ChevronRight;
  const label = isOpen ? '사이드바 접기' : '사이드바 펼치기';
  const toggleIsOpen = useSidebarStore(s => s.toggleSidebarState);

  return (
    <button
      onClick={toggleIsOpen}
      aria-pressed={isOpen}
      aria-label={label}
      className="group inline-flex h-10 w-full items-center justify-center rounded-xl border border-slate-200 bg-white hover:bg-blue-50 focus:ring-2 focus:ring-blue-200 focus:outline-none"
    >
      <Icon
        className="h-5 w-5 text-slate-700 transition-transform group-hover:-translate-y-0.5"
        aria-hidden="true"
      />
    </button>
  );
}

export default SidebarToggleButton;
