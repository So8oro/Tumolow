import { render, screen } from '@testing-library/react';
import SidebarButtonList from '../ui/SidebarButtonList';
import { SIDEBAR_CONTENTS } from '../model/constants';

describe('사이드바 버튼 리스트', () => {
  beforeEach(() => {
    render(<SidebarButtonList items={SIDEBAR_CONTENTS} />);
  });

  test('사이드바 버튼 리스트가 랜더링된다.', () => {
    expect(screen.getByLabelText('사이드바 버튼 리스트')).toBeInTheDocument();
  });

  test('사이드바 버튼 리스트에 버튼이 랜더링된다.', () => {
    SIDEBAR_CONTENTS.forEach(content => {
      expect(
        screen.getByRole('button', { name: content.text }),
      ).toBeInTheDocument();
    });
  });
});
