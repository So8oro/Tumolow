import { render, screen } from '@testing-library/react';
import RankingHeader from '@/pages/rankingPage/ui/RankingHeader';

describe('RankingHeader', () => {
  test('헤더가 올바르게 렌더링된다', () => {
    render(<RankingHeader />);

    expect(screen.getByLabelText('순위 헤더')).toBeInTheDocument();
    expect(screen.getByText('투모로우 순위')).toBeInTheDocument();
    expect(
      screen.getByText('실시간 투자 순위를 확인해보세요'),
    ).toBeInTheDocument();
  });

  test('순위 아이콘이 렌더링된다', () => {
    render(<RankingHeader />);
    const svgIcon = screen.getByLabelText('순위 헤더').querySelector('svg');
    expect(svgIcon).toBeInTheDocument();
  });

  test('순위별 색상 가이드가 렌더링된다', () => {
    render(<RankingHeader />);
    expect(screen.getByText('1위')).toBeInTheDocument();
    expect(screen.getByText('2-3위')).toBeInTheDocument();
    expect(screen.getByText('4-10위')).toBeInTheDocument();
  });

  test('헤더 구조가 올바르게 렌더링된다', () => {
    render(<RankingHeader />);
    expect(screen.getByLabelText('순위 헤더')).toBeInTheDocument();
  });
});
