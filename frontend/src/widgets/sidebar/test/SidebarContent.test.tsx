import { act, render, screen } from '@testing-library/react';
import SidebarContent from '@/widgets/sidebar/ui/SidebarContent';
import useSidebarStore from '@/widgets/sidebar/model/useSidebarStore';
import { SIDEBAR_CONTENTS } from '@/widgets/sidebar/model/constants';

describe('SidebarContent', () => {
  beforeEach(() => {
    render(<SidebarContent />);
    useSidebarStore.setState({ sidebarState: 'closed' });
  });

  test('SidebarContent 컴포넌트가 렌더링 된다.', () => {
    expect(screen.getByLabelText('사이드바 콘텐츠')).toBeInTheDocument();
  });

  for (const item of SIDEBAR_CONTENTS) {
    test(`사이드바 상태가 "${item.label}" 일 때 ${item.label} 컴포넌트가 렌더링 된다.`, () => {
      act(() => {
        useSidebarStore.getState().changeSidebarState(item.label);
      });
      expect(
        screen.getByRole('region', { name: item.label }),
      ).toBeInTheDocument();
    });
  }
});
