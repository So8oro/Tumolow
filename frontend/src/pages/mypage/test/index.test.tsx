import { render, screen } from '@testing-library/react';
import MyPage from '@/pages/mypage/page/index';
import MemoryRouterWrapped from '@/app/routes/MemoryRouterWrapped';

describe('MyPage', () => {
  beforeEach(() => {
    render(<MemoryRouterWrapped component={<MyPage />} />);
  });

  test('내투자 페이지가 렌더링 된다', () => {
    expect(
      screen.getByRole('main', { name: /my-page/i }),
    ).toBeInTheDocument();
  });
});
