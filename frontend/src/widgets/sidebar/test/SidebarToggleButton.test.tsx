import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SidebarToggleButton from '@/widgets/sidebar/ui/SidebarToggleButton';
import * as storeModule from '@/widgets/sidebar/model/useSidebarStore';

const spy = jest.spyOn(storeModule.default.getState(), 'toggleSidebarState');

describe('SidebarToggleButton', () => {
  beforeEach(() => {
    storeModule.default.setState({ sidebarState: 'closed' });
    render(<SidebarToggleButton />);
  });
  test('SidebarToggleButton이 렌더링된다.', () => {
    expect(screen.getByRole('button')).toBeInTheDocument();
  });
  test('SidebarToggleButton을 클릭하면 해당 함수가 호출된다.', async () => {
    await userEvent.click(screen.getByRole('button'));
    expect(spy).toHaveBeenCalled();
  });
});
