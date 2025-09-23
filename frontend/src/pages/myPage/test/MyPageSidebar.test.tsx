import { render, screen } from '@testing-library/react';
import MyPageSidebar from '../ui/MyPageSidebar';

describe('MyPageSidebar', () => {
  it('MyPageSidebar 컴포넌트가 렌더링되어야 한다', () => {
    render(
      <MyPageSidebar>
        <div data-testid="test-child">Test Content</div>
      </MyPageSidebar>
    );

    expect(screen.getByLabelText(/마이페이지 사이드바/i)).toBeInTheDocument();
    expect(screen.getByTestId('test-child')).toBeInTheDocument();
  });

  it('올바른 높이가 설정되어야 한다', () => {
    render(
      <MyPageSidebar>
        <div>Test Content</div>
      </MyPageSidebar>
    );

    const sidebarElement = screen.getByLabelText(/마이페이지 사이드바/i);
    expect(sidebarElement).toHaveClass('h-full');
  });
});
