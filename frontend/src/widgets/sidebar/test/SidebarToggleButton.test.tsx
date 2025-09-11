jest.mock('../model');
import { fireEvent, render, screen } from '@testing-library/react';
import SidebarToggleButton from '../ui/SidebarToggleButton';

import { toggleSidebar } from '../model';
const mockToggleSidebar = toggleSidebar as jest.Mock;

describe('SidebarToggleButton', () => {
  test('SidebarToggleButton이 렌더링된다.', () => {
    render(<SidebarToggleButton />);
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  test('SidebarToggleButton을 클릭하면 해당 함수가 호출된다.', () => {
    render(<SidebarToggleButton />);
    fireEvent.click(screen.getByRole('button'));
    expect(mockToggleSidebar).toHaveBeenCalled();
  });
});
