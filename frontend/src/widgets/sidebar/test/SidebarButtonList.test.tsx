import { act, render, screen } from '@testing-library/react';
import SidebarButtonList from '@/widgets/sidebar/ui/SidebarButtonList';
import { SIDEBAR_BUTTON_CONTENTS } from '@/widgets/sidebar/model/constants';
import useSidebarStore from '@/widgets/sidebar/model/useSidebarStore';

describe('사이드바 버튼 리스트', () => {
  beforeEach(() => {
    render(<SidebarButtonList items={SIDEBAR_BUTTON_CONTENTS} />);
    act(() => {
      useSidebarStore.setState({ sidebarState: 'closed' });
    });
  });

  test('사이드바 버튼 리스트가 랜더링된다.', () => {
    expect(screen.getByLabelText('사이드바 버튼 리스트')).toBeInTheDocument();
  });

  test('사이드바가 열려있으면 접기 버튼이 랜더링된다.', () => {
    act(() => {
      useSidebarStore.getState().toggleSidebarState();
    });

    expect(
      screen.getByRole('button', { name: '사이드바 접기' }),
    ).toBeInTheDocument();
  });

  test('사이드바가 닫혀있으면 펼치기 버튼이 랜더링된다.', () => {
    expect(
      screen.getByRole('button', { name: '사이드바 펼치기' }),
    ).toBeInTheDocument();
  });

  test('사이드바 버튼 리스트에 버튼이 랜더링된다.', () => {
    SIDEBAR_BUTTON_CONTENTS.forEach(content => {
      expect(
        screen.getByRole('button', { name: content.label }),
      ).toBeInTheDocument();
    });
  });
});
