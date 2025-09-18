import { render, screen } from '@testing-library/react';
import AssetsTab from '@/widgets/mypage/ui/AssetsTab';

describe('자산 탭', () => {
  beforeEach(() => {
    render(<AssetsTab />);
  });

  test('자산 탭이 렌더링된다.', () => {
    expect(screen.getByLabelText('자산 탭 콘텐츠')).toBeInTheDocument();
  });

  test('계좌 정보가 렌더링된다.', () => {
    expect(screen.getByText('투모로우 177-01-075884')).toBeInTheDocument();
  });

  test('보유주식과 예수금이 표시된다.', () => {
    expect(screen.getByText('보유주식')).toBeInTheDocument();
    expect(screen.getByText('예수금')).toBeInTheDocument();
    expect(screen.getByText('1,000,000원')).toBeInTheDocument();
  });
});