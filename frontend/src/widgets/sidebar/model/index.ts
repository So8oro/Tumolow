import { RealtimeStock } from '@/widgets/sidebar/model/constants';
import { RealtimeCategoryLabel } from '@/widgets/sidebar/model/useRealtimeCategoryStore';

const cmp = (a: number, b: number) => (a < b ? -1 : a > b ? 1 : 0);

export function sortStocks(
  list: RealtimeStock[],
  category: RealtimeCategoryLabel,
): RealtimeStock[] {
  const arr = [...list];

  arr.sort((a, b) => {
    switch (category) {
      case RealtimeCategoryLabel.amount: {
        const primary = cmp(b.amount, a.amount);
        if (primary !== 0) return primary;
        const tie1 = cmp(b.changeRate, a.changeRate);
        if (tie1 !== 0) return tie1;
        return cmp(a.stockCode.localeCompare(b.stockCode), 0);
      }
      case RealtimeCategoryLabel.volume: {
        const primary = cmp(b.volume, a.volume);
        if (primary !== 0) return primary;
        const tie1 = cmp(b.changeRate, a.changeRate);
        if (tie1 !== 0) return tie1;
        return cmp(a.stockCode.localeCompare(b.stockCode), 0);
      }
      case RealtimeCategoryLabel.up: {
        const primary = cmp(b.changeRate, a.changeRate);
        if (primary !== 0) return primary;
        const tie1 = cmp(b.volume, a.volume);
        if (tie1 !== 0) return tie1;
        return cmp(a.stockCode.localeCompare(b.stockCode), 0);
      }
      case RealtimeCategoryLabel.down: {
        const primary = cmp(a.changeRate, b.changeRate);
        if (primary !== 0) return primary;
        const tie1 = cmp(b.volume, a.volume);
        if (tie1 !== 0) return tie1;
        return cmp(a.stockCode.localeCompare(b.stockCode), 0);
      }
    }
  });

  return arr;
}

import useChatStore from '@/widgets/sidebar/model/useChatStore';
import { FormEvent } from 'react';
import { postChat } from '@/features/postChat/requests';

export const submitChatting = (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  const formData = new FormData(e.target as HTMLFormElement);
  if (formData.get('text') === '') return;
  e.currentTarget.reset();
  const text = formData.get('text') as string;
  useChatStore.getState().addChat({
    content: text,
    sender: 'user',
    timestamp: new Date(),
  });
  postChat(text);
};
