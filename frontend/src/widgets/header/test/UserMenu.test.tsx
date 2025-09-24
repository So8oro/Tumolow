import { render, screen } from '@testing-library/react';
import UserMenu from '@/widgets/header/ui/UserMenu';
import { QueryProvider } from '@/app/providers/QueryProvider';

// useUserStore 모킹
jest.mock('@/entities/user/model/useUserStore', () => ({
  __esModule: true,
  default: jest.fn(),
}));

import useUserStore from '@/entities/user/model/useUserStore';
const mockUseUserStore = useUserStore as unknown as jest.Mock;

describe('UserMenu', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('유저 메뉴가 렌더링된다.', () => {
    mockUseUserStore.mockImplementation((selector: any) =>
      selector({ nickname: 'test' }),
    );

    render(
      <QueryProvider>
        <UserMenu />
      </QueryProvider>,
    );
    expect(screen.getByLabelText('user-menu')).toBeInTheDocument();
  });
});
