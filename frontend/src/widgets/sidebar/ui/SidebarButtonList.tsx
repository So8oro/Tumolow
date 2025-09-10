import { SidebarButtonProps } from '../model/constants';

function SidebarButtonList({ items }: { items: SidebarButtonProps[] }) {
  return (
    <div aria-label="사이드바 버튼 리스트">
      {items.map(item => (
        <button key={item.text} onClick={item.onClick}>
          {item.text}
        </button>
      ))}
    </div>
  );
}

export default SidebarButtonList;
