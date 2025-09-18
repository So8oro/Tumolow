import {
  Heart,
  Clock,
  TrendingUp,
  MessageCircle,
  LucideIcon,
  Wallet,
} from 'lucide-react';
import useSidebarStore, {
  SidebarContentLabel,
} from '@/widgets/sidebar/model/useSidebarStore';

export type SidebarButtonProps = {
  text: string;
  Icon: LucideIcon;
  label: SidebarContentLabel;
  onClick: () => void;
};

export const SIDEBAR_BUTTON_CONTENTS: SidebarButtonProps[] = [
  {
    text: '내 투자',
    Icon: Wallet,
    label: SidebarContentLabel.myInvestment,
    onClick: () => {
      useSidebarStore
        .getState()
        .changeSidebarState(SidebarContentLabel.myInvestment);
    },
  },
  {
    text: '관심',
    Icon: Heart,
    label: SidebarContentLabel.interest,
    onClick: () => {
      useSidebarStore
        .getState()
        .changeSidebarState(SidebarContentLabel.interest);
    },
  },
  {
    text: '최근 본',
    Icon: Clock,
    label: SidebarContentLabel.recent,
    onClick: () => {
      useSidebarStore.getState().changeSidebarState(SidebarContentLabel.recent);
    },
  },
  {
    text: '실시간',
    Icon: TrendingUp,
    label: SidebarContentLabel.realTime,
    onClick: () => {
      useSidebarStore
        .getState()
        .changeSidebarState(SidebarContentLabel.realTime);
    },
  },
  {
    text: '챗봇',
    Icon: MessageCircle,
    label: SidebarContentLabel.chatbot,
    onClick: () => {
      useSidebarStore
        .getState()
        .changeSidebarState(SidebarContentLabel.chatbot);
    },
  },
];

// import MyInvestment from '@/widgets/sidebar/ui/MyInvestment';
// import InterestStock from '@/widgets/sidebar/ui/InterestStock';
// import RecentStock from '@/widgets/sidebar/ui/RecentStock';
// import RealTimeStock from '@/widgets/sidebar/ui/RealTimeStock';
// import ChatBot from '@/widgets/sidebar/ui/ChatBot';

export type SidebarContentProps = {
  label: SidebarContentLabel;
  component: React.ReactElement;
};

export const SIDEBAR_CONTENTS: SidebarContentProps[] = [
  // {
  //   label: SidebarContentLabel.MyInvestment,
  //   component: MyInvestment,
  // },
  // {
  //   label: SidebarContentLabel.Interest,
  //   component: InterestStock,
  // },
  // {
  //   label: SidebarContentLabel.Recent,
  //   component: RecentStock,
  // },
  // {
  //   label: SidebarContentLabel.RealTime,
  //   component: RealTimeStock,
  // },
  // {
  //   label: SidebarContentLabel.Chatbot,
  //   component: ChatBot,
  // },
];
