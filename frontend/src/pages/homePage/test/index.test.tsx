import { render, screen } from '@testing-library/react';
import HomePage from '@/pages/homePage/page/index';
import MemoryRouterWrapped from '@/app/routes/MemoryRouterWrapped';

describe('HomePage', () => {
  beforeEach(() => {
    render(<MemoryRouterWrapped component={<HomePage />} />);
  });

  test('메인 페이지가 렌더링 된다', () => {
    expect(
      screen.getByRole('main', { name: /home-page/i }),
    ).toBeInTheDocument();
  });
});
