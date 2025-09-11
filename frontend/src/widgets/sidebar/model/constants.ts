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
} from 'lucide-react';

export type SidebarButtonProps = {
  text?: string;
  ICON: LucideIcon;
  label: string;
  onClick: () => void;
};

export const SIDEBAR_CONTENTS: SidebarButtonProps[] = [];
