import { create } from 'zustand';

export enum RealtimeCategoryLabel {
  amount = '거래대금',
  volume = '거래량',
  up = '급상승',
  down = '급하락',
}

interface RealtimeCategoryState {
  realtimeCategoryState: string;
}
interface RealtimeCategoryAction {
  changeRealtimeCategoryState: (realtimeCategoryState: string) => void;
}

const initialState: RealtimeCategoryState = {
  realtimeCategoryState: RealtimeCategoryLabel.amount,
};

const useRealtimeCategoryStore = create<
  RealtimeCategoryState & RealtimeCategoryAction
>()((set, get) => ({
  ...initialState,
  changeRealtimeCategoryState: (realtimeCategoryState: string) => {
    if (realtimeCategoryState === get().realtimeCategoryState) {
      return;
    } else {
      set({ realtimeCategoryState: realtimeCategoryState });
    }
  },
}));

export default useRealtimeCategoryStore;
