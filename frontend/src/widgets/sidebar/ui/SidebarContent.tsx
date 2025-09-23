import useSidebarStore from '@/widgets/sidebar/model/useSidebarStore';
import { SidebarContentLabel } from '@/widgets/sidebar/model/useSidebarStore';
import clsx from 'clsx';
import InterestSidebarContent from '@/widgets/sidebar/ui/InterestSidebarContent';
import { Suspense } from 'react';
import InterestSidebarContentSkeleton from '@/widgets/sidebar/ui/InterestSidebarContentSkeleton';
import MyInvestmentSidebarContent from '@/widgets/sidebar/ui/MyInvestmentSidebarContent';
import MyInvestmentSidebarContentSkeleton from '@/widgets/sidebar/ui/MyInvestmentSidebarContentSkeleton';
import RecentSidebarContent from '@/widgets/sidebar/ui/RecentSidebarContent';
import RecentSidebarContentSkeleton from '@/widgets/sidebar/ui/RecentSidebarContentSkeleton';
import RealtimeSidebarContent from '@/widgets/sidebar/ui/RealtimeSidebarContent';
import RealtimeSidebarContentSkeleton from '@/widgets/sidebar/ui/RealtimeSidebarContentSkeleton';
import ChatBot from '@/widgets/sidebar/ui/ChatBot';

import LoginPrompt from '@/shared/ui/LoginPrompt';
import ErrorBoundary from '@/shared/ui/ErrorBoundary';

function SidebarContent() {
  const sidebarState = useSidebarStore(s => s.sidebarState);

  const currentContents = () => {
    switch (sidebarState) {
      case SidebarContentLabel.myInvestment:
        return <MyInvestmentSidebarContent />;
      case SidebarContentLabel.interest:
        return <InterestSidebarContent />;
      case SidebarContentLabel.recent:
        return <RecentSidebarContent />;
      case SidebarContentLabel.realtime:
        return <RealtimeSidebarContent />;
      case SidebarContentLabel.chatbot:
        return <ChatBot />;
      default:
        return null;
    }
  };

  const currentSkeleton = () => {
    switch (sidebarState) {
      case SidebarContentLabel.interest:
        return <InterestSidebarContentSkeleton />;
      case SidebarContentLabel.myInvestment:
        return <MyInvestmentSidebarContentSkeleton />;
      case SidebarContentLabel.recent:
        return <RecentSidebarContentSkeleton />;
      case SidebarContentLabel.realtime:
        return <RealtimeSidebarContentSkeleton />;
      default:
        return null;
    }
  };

  const isOpen = useSidebarStore(s => s.sidebarState !== 'closed');

  return (
    <div
      aria-label="사이드바 콘텐츠"
      className={clsx(
        'top-0 right-28 z-50 h-full min-h-0 transition-all duration-300',
        isOpen ? 'w-80' : 'w-0',
      )}
    >
      <Suspense fallback={currentSkeleton()}>
        <ErrorBoundary
          fallbackRender={() => (
            <LoginPrompt
              title="로그인이 필요합니다"
              className="h-full bg-[#F6F7F9]"
              description="내 투자 정보를 확인하려면 로그인해주세요."
            />
          )}
          resetKeys={[sidebarState]}
        >
          {currentContents()}
        </ErrorBoundary>
      </Suspense>
    </div>
  );
}

export default SidebarContent;
