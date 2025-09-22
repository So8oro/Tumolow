import { render, screen } from '@testing-library/react';
import RemoveRecentStockButton from '@/entities/recentStock/ui/RemoveRecentStockButton';
import { QueryProvider } from '@/app/providers/QueryProvider';
import userEvent from '@testing-library/user-event';

const onClick = jest.fn();

describe('RemoveRecentStockButton', () => {
  test('최근 본 주식 제거 버튼이 렌더링 되어야 한다.', () => {
    render(
      <QueryProvider>
        <RemoveRecentStockButton onClick={onClick} stockName="test" />
      </QueryProvider>,
    );
    expect(screen.getByLabelText('최근 본 주식 제거 test')).toBeInTheDocument();
  });

  test('최근 본 주식 제거 버튼이 클릭되면 Onclick 함수가 호출된다.', async () => {
    render(
      <QueryProvider>
        <RemoveRecentStockButton onClick={onClick} stockName="test" />
      </QueryProvider>,
    );
    const button = screen.getByRole('button');
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalled();
  });
});
