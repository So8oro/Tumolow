import {
  Heart,
  Clock,
  TrendingUp,
  MessageCircle,
  LucideIcon,
  Wallet,
  Plus,
  Minus,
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
    label: SidebarContentLabel.realtime,
    onClick: () => {
      useSidebarStore
        .getState()
        .changeSidebarState(SidebarContentLabel.realtime);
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

export type SidebarStockData = {
  stockCode: string;
  stockName: string;
  stockPrice: number;
  stockChange?: number;
  stockChangeRate?: string;
  isDown?: boolean;
};

export interface InterestStock {
  stockCode: string;
  price: number;
  change: number;
  changeRate: number;
}

export interface MyInvestmentStock {
  stockCode: string;
  price: number;
  avgPrice: number;
  qty: number;
}

export interface RealtimeStock {
  stockCode: string;
  price: number;
  high: number;
  low: number;
  open: number;
  standard: number;
  change: number;
  changeRate: number;
  volume: number;
  amount: number;
}

export interface RealtimeStockResponse {
  baseTime: number;
  criteria: {
    ranking: string;
    stockCode_count: number;
  };
  count: number;
  Out: RealtimeStock[];
}

export const RECENT_STOCK_LIST_KEY = 'recentStockList';

export interface Message {
  content: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}
