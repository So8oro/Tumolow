jest.mock('@/entities/interestStock/model/hooks');
import { act, render, screen, waitFor } from '@testing-library/react';
import SidebarContent from '@/widgets/sidebar/ui/SidebarContent';
import useSidebarStore from '@/widgets/sidebar/model/useSidebarStore';
import { QueryProvider } from '@/app/providers/QueryProvider';
import { useInterestStock } from '@/entities/interestStock/model/hooks';
import { interestStockMock as mockInterestStock } from '@/widgets/sidebar/model/mocks';
import { SidebarContentLabel } from '@/widgets/sidebar/model/useSidebarStore';

describe('SidebarContent', () => {
  beforeEach(() => {
    (useInterestStock as jest.Mock).mockReturnValue({
      data: mockInterestStock,
    });
  });

  test('SidebarContent 컴포넌트가 렌더링 된다.', () => {
    render(
      <QueryProvider>
        <SidebarContent />
      </QueryProvider>,
    );
    expect(screen.getByLabelText('사이드바 콘텐츠')).toBeInTheDocument();
  });

  for (const item of Object.values(SidebarContentLabel)) {
    test(`사이드바 상태가 "${item}" 일 때 ${item} 컴포넌트가 렌더링 된다.`, async () => {
      render(
        <QueryProvider>
          <SidebarContent />
        </QueryProvider>,
      );

      act(() => {
        useSidebarStore.getState().changeSidebarState(item);
      });

      await waitFor(() => {
        expect(screen.getByRole('region', { name: item })).toBeInTheDocument();
      });
    });
  }
});
