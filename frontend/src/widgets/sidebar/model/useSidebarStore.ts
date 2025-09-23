import { create } from 'zustand';

export enum SidebarContentLabel {
  myInvestment = '내 투자',
  interest = '관심 주식',
  recent = '최근 본 주식',
  realtime = '실시간 주식',
  chatbot = '챗봇',
}

interface SidebarState {
  sidebarState: string;
  lastSidebarState: string;
}
interface SidebarAction {
  changeSidebarState: (sidebarState: string) => void;
  toggleSidebarState: () => void;
}

const initialState: SidebarState = {
  sidebarState: 'closed',
  lastSidebarState: SidebarContentLabel.myInvestment,
};

const useSidebarStore = create<SidebarState & SidebarAction>()((set, get) => ({
  ...initialState,
  changeSidebarState: (sidebarState: string) => {
    if (sidebarState === get().sidebarState) {
      set({ lastSidebarState: get().sidebarState });
      set({ sidebarState: 'closed' });
    } else {
      set({ sidebarState: sidebarState });
    }
  },
  toggleSidebarState: () => {
    if (get().sidebarState === 'closed') {
      set({ sidebarState: get().lastSidebarState });
    } else {
      set({ lastSidebarState: get().sidebarState });
      set({ sidebarState: 'closed' });
    }
  },
}));

export default useSidebarStore;
