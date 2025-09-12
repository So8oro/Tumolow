import { create } from 'zustand';
interface SidebarState {
  selectedItem: string;
  lastSelectedItem: string;
}
interface SidebarAction {
  changeSelectedItem: (selectedItem: string) => void;
  toggleSelectedItem: () => void;
}

const initialState: SidebarState = {
  selectedItem: 'closed',
  lastSelectedItem: 'my-investment-page',
};

const useSidebarStore = create<SidebarState & SidebarAction>()((set, get) => ({
  ...initialState,
  changeSelectedItem: (selectedItem: string) => {
    if (selectedItem === get().selectedItem) {
      set({ lastSelectedItem: get().selectedItem });
      set({ selectedItem: 'closed' });
    } else {
      set({ selectedItem: selectedItem });
    }
  },
  toggleSelectedItem: () => {
    if (get().selectedItem === 'closed') {
      set({ selectedItem: get().lastSelectedItem });
    } else {
      set({ lastSelectedItem: get().selectedItem });
      set({ selectedItem: 'closed' });
    }
  },
}));

export default useSidebarStore;
