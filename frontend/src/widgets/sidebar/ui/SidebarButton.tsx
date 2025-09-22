import { SidebarButtonProps } from '@/widgets/sidebar/model/constants';
import clsx from 'clsx';
import useSidebarStore from '@/widgets/sidebar/model/useSidebarStore';

function SidebarButton({
  sidebarButtonProps,
}: {
  sidebarButtonProps: SidebarButtonProps;
}) {
  const base =
    'group inline-flex h-16 w-full flex-col items-center justify-center border transition-colors ' +
    'focus:outline-none focus:ring-2 rounded-xl focus:ring-blue-200';

  const normal =
    'bg-white z-10 border-slate-200 text-slate-700 hover:bg-blue-50';

  const active =
    'bg-teal-600 border-teal-600 text-white hover:bg-teal-600 z-20';
  const { Icon, text, onClick, label } = sidebarButtonProps;

  const isActive = useSidebarStore(
    s => s.sidebarState === sidebarButtonProps.label,
  );
  return (
    <button
      onClick={onClick}
      className={clsx(base, isActive ? active : normal)}
      aria-current={isActive ? 'page' : undefined}
      aria-pressed={isActive}
      aria-label={label}
    >
      <Icon
        className={clsx(
          'h-5 w-5 transition-transform',
          isActive ? 'text-white' : 'text-slate-700',
          'group-hover:-translate-y-0.5',
        )}
        aria-hidden="true"
      />
      <span
        className={clsx(
          'mt-1 text-[11px] leading-none font-medium',
          isActive ? 'text-white' : 'text-slate-700',
        )}
      >
        {text}
      </span>
    </button>
  );
}
export default SidebarButton;
