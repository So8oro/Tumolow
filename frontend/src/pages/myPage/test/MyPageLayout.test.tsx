import { render, screen } from '@testing-library/react';
import MyPageLayout from '../ui/MyPageLayout';

describe('MyPageLayout', () => {
  it('MyPageLayout 컴포넌트가 렌더링되어야 한다', () => {
    render(
      <MyPageLayout>
        <div data-testid="test-child">Test Content</div>
      </MyPageLayout>
    );

    expect(screen.getByRole('main', { name: /my-page/i })).toBeInTheDocument();
    expect(screen.getByTestId('test-child')).toBeInTheDocument();
  });

  it('헤더 높이를 고려한 높이가 설정되어야 한다', () => {
    render(
      <MyPageLayout>
        <div>Test Content</div>
      </MyPageLayout>
    );

    const mainElement = screen.getByRole('main', { name: /my-page/i });
    expect(mainElement).toHaveClass('h-[calc(100vh-4rem)]');
  });
});
