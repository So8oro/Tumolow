import { create } from 'zustand';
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
  lastSidebarState: 'my-investment-page',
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
