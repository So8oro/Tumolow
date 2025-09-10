import {
  Heart,
  Clock,
  TrendingUp,
  User,
  X,
  Plus,
  ChevronLeft,
  ChevronRight,
  Trophy,
  Home,
  MessageCircle,
  Send,
  LucideIcon,
} from 'lucide-react';

export type SidebarButtonProps = {
  text: string;
  icon: LucideIcon;
  onClick: () => void;
};

export const SIDEBAR_CONTENTS: SidebarButtonProps[] = [];
