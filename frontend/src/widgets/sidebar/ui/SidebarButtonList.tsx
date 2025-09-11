import { SidebarButtonProps } from '../model/constants';
import SidebarButton from './SidebarButton';
import SidebarToggleButton from './SidebarToggleButton';

function SidebarButtonList({ items }: { items: SidebarButtonProps[] }) {
  return (
    <div
      className="bg-muted/30 border-border flex h-full w-160 flex-col border-l"
      aria-label="사이드바 버튼 리스트"
    >
      <SidebarToggleButton />
      {items.map(item => (
        <SidebarButton key={item.ICON.toString()} sidebarButtonProps={item} />
      ))}
    </div>
  );
}

export default SidebarButtonList;
