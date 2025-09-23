import { SidebarButtonProps } from '@/widgets/sidebar/model/constants';
import SidebarButton from '@/widgets/sidebar/ui/SidebarButton';
import SidebarToggleButton from '@/widgets/sidebar/ui/SidebarToggleButton';

function SidebarButtonList({ items }: { items: SidebarButtonProps[] }) {
  return (
    <nav
      className="flex h-full w-28 flex-col gap-2 overflow-y-auto border-l border-slate-200 bg-[#F6F7F9] p-2 [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300/70 [&::-webkit-scrollbar-track]:bg-transparent"
      aria-label="사이드바 버튼 리스트"
    >
      <SidebarToggleButton />
      {items.map(item => (
        <SidebarButton key={item.label} sidebarButtonProps={item} />
      ))}
    </nav>
  );
}

export default SidebarButtonList;
