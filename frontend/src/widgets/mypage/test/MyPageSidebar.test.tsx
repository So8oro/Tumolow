import { render, screen } from '@testing-library/react';
import MyPageSidebar from '@/widgets/mypage/ui/MyPageSidebar';

const mockMenuItems = [
  { name: "자산", active: true },
  { name: "거래내역", active: false },
];

const mockOnMenuChange = jest.fn();

describe('마이페이지 사이드바', () => {
  beforeEach(() => {
    render(
      <MyPageSidebar 
        menuItems={mockMenuItems}
        activeMenu="자산"
        onMenuChange={mockOnMenuChange}
      />
    );
  });

  test('메뉴 아이템들이 렌더링된다.', () => {
    expect(screen.getByLabelText('마이페이지 사이드바')).toBeInTheDocument();
    expect(screen.getByLabelText('자산 탭')).toBeInTheDocument();
    expect(screen.getByLabelText('거래내역 탭')).toBeInTheDocument();
  });
});