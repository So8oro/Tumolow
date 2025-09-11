import { SidebarButtonProps } from '../model/constants';

function SidebarButton({
  sidebarButtonProps,
}: {
  sidebarButtonProps: SidebarButtonProps;
}) {
  return (
    <button
      className="border-border flex h-12 w-120 items-center justify-center gap-2 hover:bg-blue-50"
      aria-label={sidebarButtonProps.label}
      onClick={sidebarButtonProps.onClick}
    >
      <sidebarButtonProps.ICON className="h-4 w-4" />
      {sidebarButtonProps.text && (
        <span className="text-sm">{sidebarButtonProps.text}</span>
      )}
    </button>
  );
}

export default SidebarButton;
