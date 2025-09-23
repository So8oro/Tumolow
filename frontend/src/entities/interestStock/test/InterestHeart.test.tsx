import { render, screen } from '@testing-library/react';
import InterestHeart from '@/entities/interestStock/ui/InterestHeart';
import { QueryProvider } from '@/app/providers/QueryProvider';
import userEvent from '@testing-library/user-event';

const onClick = jest.fn();

describe('InterestHeart', () => {
  test('관심하트가 렌더링 되어야 한다.', () => {
    render(
      <QueryProvider>
        <InterestHeart
          stockName="test"
          isInterestStock={false}
          onClick={onClick}
        />
      </QueryProvider>,
    );
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  test('관심하트가 클릭되면 Onclick 함수가 호출된다.', async () => {
    render(
      <QueryProvider>
        <InterestHeart
          stockName="test"
          isInterestStock={false}
          onClick={onClick}
        />
      </QueryProvider>,
    );
    const button = screen.getByRole('button');
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalled();
  });

  test('관심 종목이면 꽉찬 하트 루시드 아이콘이 렌더링 된다.', async () => {
    render(
      <QueryProvider>
        <InterestHeart
          stockName="test"
          isInterestStock={true}
          onClick={onClick}
        />
      </QueryProvider>,
    );
    const heart = screen.getByLabelText('test 관심 취소');
    expect(heart).toHaveAttribute('fill', 'red');
  });
  test('관심 종목이 아니면 빈 하트 루시드 아이콘이 렌더링 된다.', async () => {
    render(
      <QueryProvider>
        <InterestHeart
          stockName="test"
          isInterestStock={false}
          onClick={onClick}
        />
      </QueryProvider>,
    );
    const heart = screen.getByLabelText('test 관심 추가');
    expect(heart).toHaveAttribute('fill', 'none');
  });
});
