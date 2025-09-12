import {
  Heart,
  Clock,
  TrendingUp,
  User,
  Plus,
  Trophy,
  Home,
  MessageCircle,
  Send,
  LucideIcon,
  Settings,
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
    text: 'Home',
    Icon: Home,
    label: 'home-page',
    onClick: () => {},
  },
  {
    text: 'Profile',
    Icon: User,
    label: 'profile-page',
    onClick: () => {},
  },
  {
    text: 'Settings',
    Icon: Settings,
    label: 'settings-page',
    onClick: () => {},
  },
  {
    text: '내 투자',
    Icon: Wallet,
    label: 'my-investment-page',
    onClick: () => {
      useSidebarStore.getState().changeSelectedItem('my-investment-page');
    },
  },
];
