import { SIDEBAR_CONTENTS } from './model/constants';
import SidebarButtonList from './ui/SidebarButtonList';

function Sidebar() {
  return (
    <nav aria-label="사이드바" className="absolute top-0 right-0 flex h-full">
      <article aria-label="사이드바 콘텐츠">사이드바 콘텐츠</article>
      <SidebarButtonList items={SIDEBAR_CONTENTS} />
    </nav>
  );
}

export default Sidebar;
