import useSidebarStore from './useSidebarStore';

export const toggleSidebar = () => {
  useSidebarStore.getState().setIsOpen(!useSidebarStore.getState().isOpen);
  console.log(useSidebarStore.getState().isOpen);
};
