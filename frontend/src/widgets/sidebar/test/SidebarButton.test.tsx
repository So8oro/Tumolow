import { render, screen } from '@testing-library/react';
import SidebarButton from '@/widgets/sidebar/ui/SidebarButton';
import { SidebarButtonProps } from '@/widgets/sidebar/model/constants';
import { Settings } from 'lucide-react';
import userEvent from '@testing-library/user-event';
import { SidebarContentLabel } from '@/widgets/sidebar/model/useSidebarStore';

const mockSidebarButtonProps: SidebarButtonProps = {
  text: 'test',
  Icon: Settings,
  label: SidebarContentLabel.myInvestment,
  onClick: jest.fn(),
};

describe('사이드바 버튼', () => {
  beforeEach(() => {
    render(<SidebarButton sidebarButtonProps={mockSidebarButtonProps} />);
  });
  test('사이드바 버튼이 랜더링된다.', () => {
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  test('사이드바 버튼을 클릭하면 해당 함수가 호출된다.', async () => {
    const button = screen.getByRole('button');
    await userEvent.click(button);
    expect(mockSidebarButtonProps.onClick).toHaveBeenCalled();
  });
});
