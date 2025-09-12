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
    onClick: () => {
      useSidebarStore.setState({ selectedItem: 'home-page' });
    },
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
];
