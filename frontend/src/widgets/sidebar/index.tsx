import { SIDEBAR_CONTENTS } from './model/constants';
import SidebarButtonList from './ui/SidebarButtonList';

function Sidebar() {
  return (
    <nav aria-label="사이드바">
      <article aria-label="사이드바 콘텐츠">사이드바 콘텐츠</article>
      <SidebarButtonList items={SIDEBAR_CONTENTS} />
    </nav>
  );
}

export default Sidebar;
