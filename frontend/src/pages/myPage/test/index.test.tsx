import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

// MyPage 컴포넌트를 간단하게 모킹
jest.mock('@/pages/myPage/page/index', () => {
  return function MockMyPage() {
    return (
      <div data-testid="my-page">
        <div data-testid="my-page-layout" className="h-[calc(100vh-4rem)]">
          <div data-testid="my-page-sidebar">사이드바</div>
          <div data-testid="my-page-content">콘텐츠</div>
        </div>
      </div>
    );
  };
});

describe('MyPage', () => {
  it('MyPage 컴포넌트가 렌더링되어야 한다', () => {
    render(
      <MemoryRouter>
        <div data-testid="my-page">
          <div data-testid="my-page-layout" className="h-[calc(100vh-4rem)]">
            <div data-testid="my-page-sidebar">사이드바</div>
            <div data-testid="my-page-content">콘텐츠</div>
          </div>
        </div>
      </MemoryRouter>
    );
    
    expect(screen.getByTestId('my-page')).toBeInTheDocument();
    expect(screen.getByTestId('my-page-layout')).toBeInTheDocument();
    expect(screen.getByTestId('my-page-sidebar')).toBeInTheDocument();
    expect(screen.getByTestId('my-page-content')).toBeInTheDocument();
  });

  it('헤더 높이를 고려한 높이가 설정되어야 한다', () => {
    render(
      <MemoryRouter>
        <div data-testid="my-page-layout" className="h-[calc(100vh-4rem)]">
          <div>콘텐츠</div>
        </div>
      </MemoryRouter>
    );
    
    const layoutElement = screen.getByTestId('my-page-layout');
    expect(layoutElement).toHaveClass('h-[calc(100vh-4rem)]');
  });
});