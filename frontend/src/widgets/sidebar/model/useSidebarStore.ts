import { create } from 'zustand';
interface SidebarState {
  isOpen: boolean;
  selectedItem: string;
}
interface SidebarAction {
  setIsOpen: (isOpen: boolean) => void;
  setSelectedItem: (selectedItem: string) => void;
}

const initialState: SidebarState = {
  isOpen: false,
  selectedItem: 'default',
};

const useSidebarStore = create<SidebarState & SidebarAction>()(set => ({
  ...initialState,
  setIsOpen: (isOpen: boolean) => set({ isOpen }),
  setSelectedItem: (selectedItem: string) => set({ selectedItem }),
}));

export default useSidebarStore;
