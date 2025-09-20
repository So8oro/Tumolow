import { render, screen } from '@testing-library/react';
import TransactionsTab from '../ui/TransactionsTab';

describe('TransactionsTab', () => {
  it('거래내역 탭이 렌더링되어야 한다', () => {
    render(<TransactionsTab />);

    expect(screen.getByLabelText('거래내역 탭 콘텐츠')).toBeInTheDocument();
    expect(screen.getByText('거래내역')).toBeInTheDocument();
    expect(screen.getByText('거래내역이 없습니다.')).toBeInTheDocument();
  });

  it('올바른 CSS 클래스를 가져야 한다', () => {
    render(<TransactionsTab />);

    const container = screen.getByLabelText('거래내역 탭 콘텐츠');
    expect(container).toHaveClass('w-full');

    const card = container.querySelector('.bg-white.rounded-2xl');
    expect(card).toBeInTheDocument();
  });

  it('제목이 올바르게 표시되어야 한다', () => {
    render(<TransactionsTab />);

    const title = screen.getByText('거래내역');
    expect(title).toHaveClass('text-lg', 'font-semibold', 'text-gray-900', 'mb-4');
  });

  it('빈 상태 메시지가 표시되어야 한다', () => {
    render(<TransactionsTab />);

    const emptyMessage = screen.getByText('거래내역이 없습니다.');
    expect(emptyMessage).toHaveClass('text-gray-500');
  });

  it('접근성을 위한 aria-label이 있어야 한다', () => {
    render(<TransactionsTab />);

    expect(screen.getByLabelText('거래내역 탭 콘텐츠')).toBeInTheDocument();
  });
});
