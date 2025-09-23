import { SIDEBAR_BUTTON_CONTENTS } from '@/widgets/sidebar/model/constants';
import SidebarButtonList from '@/widgets/sidebar/ui/SidebarButtonList';
import SidebarContent from '@/widgets/sidebar/ui/SidebarContent';

function Sidebar() {
  return (
    <nav
      aria-label="사이드바"
      className="absolute top-0 right-0 flex h-full min-h-0"
    >
      <SidebarContent />
      <SidebarButtonList items={SIDEBAR_BUTTON_CONTENTS} />
    </nav>
  );
}

export default Sidebar;
