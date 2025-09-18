import useSidebarStore from '@/widgets/sidebar/model/useSidebarStore';
import { SidebarContentLabel } from '@/widgets/sidebar/model/useSidebarStore';
import clsx from 'clsx';

function SidebarContent() {
  const sidebarState = useSidebarStore(s => s.sidebarState);

  const currentContents = () => {
    switch (sidebarState) {
      case SidebarContentLabel.myInvestment:
        return (
          <div role="region" aria-label={SidebarContentLabel.myInvestment}>
            MyInvestmentPage
          </div>
        );
      case SidebarContentLabel.interest:
        return (
          <div role="region" aria-label={SidebarContentLabel.interest}>
            InterestPage
          </div>
        );
      case SidebarContentLabel.recent:
        return (
          <div role="region" aria-label={SidebarContentLabel.recent}>
            RecentPage
          </div>
        );
      case SidebarContentLabel.realTime:
        return (
          <div role="region" aria-label={SidebarContentLabel.realTime}>
            RealTimePage
          </div>
        );
      case SidebarContentLabel.chatbot:
        return (
          <div role="region" aria-label={SidebarContentLabel.chatbot}>
            ChatPage
          </div>
        );
      default:
        return null;
    }
  };

  const isOpen = useSidebarStore(s => s.sidebarState !== 'closed');

  return (
    <div
      aria-label="사이드바 콘텐츠"
      className={clsx(
        'bg-red-500 transition-all duration-300',
        isOpen ? 'w-80' : 'w-0',
      )}
    >
      {currentContents()}
    </div>
  );
}

export default SidebarContent;
