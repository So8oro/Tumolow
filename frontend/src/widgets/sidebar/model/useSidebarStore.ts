import { create } from 'zustand';
interface SidebarState {
  isOpen: boolean;
  selectedItem: string;
}
interface SidebarAction {
  toggleIsOpen: () => void;
  changeSelectedItem: (selectedItem: string) => void;
}

const initialState: SidebarState = {
  isOpen: false,
  selectedItem: 'default',
};

const useSidebarStore = create<SidebarState & SidebarAction>()((set, get) => ({
  ...initialState,
  toggleIsOpen: () => set({ isOpen: !get().isOpen }),
  changeSelectedItem: (selectedItem: string) => {
    if (selectedItem === get().selectedItem) {
      set({ selectedItem: 'default' });
    } else {
      set({ selectedItem: selectedItem });
    }
  },
}));

export default useSidebarStore;
