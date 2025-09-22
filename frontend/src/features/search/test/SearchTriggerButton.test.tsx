import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SearchTriggerButton from '../ui/SearchTriggerButton';

describe('SearchTriggerButton', () => {
  const mockOnClick = jest.fn();

  beforeEach(() => {
    mockOnClick.mockClear();
  });

  it('검색 아이콘과 키보드 단축키가 렌더링되어야 한다', () => {
    render(<SearchTriggerButton onClick={mockOnClick} />);
    
    const searchIcon = screen.getByRole('button').querySelector('svg');
    expect(searchIcon).toBeInTheDocument();
    
    expect(screen.getByText('/')).toBeInTheDocument();
    expect(screen.getByText('를 눌러 검색하세요')).toBeInTheDocument();
  });

  it('클릭 시 onClick이 호출되어야 한다', async () => {
    const user = userEvent.setup();
    render(<SearchTriggerButton onClick={mockOnClick} />);
    
    const button = screen.getByRole('button');
    await user.click(button);
    
    expect(mockOnClick).toHaveBeenCalledTimes(1);
  });

  it('키보드 단축키가 올바른 스타일을 가져야 한다', () => {
    render(<SearchTriggerButton onClick={mockOnClick} />);
    
    const kbd = screen.getByText('/');
    expect(kbd).toHaveClass('bg-blue-50', 'border-blue-200', 'text-blue-600');
  });
});
