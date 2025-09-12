import {
  Heart,
  Clock,
  TrendingUp,
  MessageCircle,
  LucideIcon,
  Wallet,
} from 'lucide-react';
import useSidebarStore from '@/widgets/sidebar/model/useSidebarStore';

export type SidebarButtonProps = {
  text: string;
  Icon: LucideIcon;
  label: string;
  onClick: () => void;
};

export const SIDEBAR_CONTENTS: SidebarButtonProps[] = [
  {
    text: '내 투자',
    Icon: Wallet,
    label: 'my-investment-page',
    onClick: () => {
      useSidebarStore.getState().changeSidebarState('my-investment-page');
    },
  },
  {
    text: '관심',
    Icon: Heart,
    label: 'interest-page',
    onClick: () => {
      useSidebarStore.getState().changeSidebarState('interest-page');
    },
  },
  {
    text: '최근 본',
    Icon: Clock,
    label: 'recent-page',
    onClick: () => {
      useSidebarStore.getState().changeSidebarState('recent-page');
    },
  },
  {
    text: '실시간',
    Icon: TrendingUp,
    label: 'real-time-page',
    onClick: () => {
      useSidebarStore.getState().changeSidebarState('real-time-page');
    },
  },
  {
    text: '챗봇',
    Icon: MessageCircle,
    label: 'chat-page',
    onClick: () => {
      useSidebarStore.getState().changeSidebarState('chat-page');
    },
  },
];
