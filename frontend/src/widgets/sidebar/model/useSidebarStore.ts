import { create } from 'zustand';
interface SidebarState {
  isOpen: boolean;
  selectedItem: string;
}
interface SidebarAction {
  toggleIsOpen: () => void;
  setSelectedItem: (selectedItem: string) => void;
}

const initialState: SidebarState = {
  isOpen: false,
  selectedItem: 'default',
};

const useSidebarStore = create<SidebarState & SidebarAction>()((set, get) => ({
  ...initialState,
  toggleIsOpen: () => set({ isOpen: !get().isOpen }),
  setSelectedItem: (selectedItem: string) => set({ selectedItem }),
}));

export default useSidebarStore;
