import { create } from 'zustand';

interface RealtimeChartState {
  selectedTab: string;
  currentPage: number;
  setSelectedTab: (tab: string) => void;
  setCurrentPage: (page: number) => void;
  resetPage: () => void;
}

export const useRealtimeChartStore = create<RealtimeChartState>((set) => ({
  selectedTab: '급상승',
  currentPage: 1,
  setSelectedTab: (tab: string) => set({ selectedTab: tab, currentPage: 1 }),
  setCurrentPage: (page: number) => set({ currentPage: page }),
  resetPage: () => set({ currentPage: 1 }),
}));
