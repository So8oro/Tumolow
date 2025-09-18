import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import MyPage from '../index';

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

describe('마이페이지', () => {
  beforeEach(() => {
    render(
      <BrowserRouter>
        <MyPage />
      </BrowserRouter>
    );
  });

  test('마이페이지가 렌더링된다.', () => {
    expect(screen.getByLabelText('마이페이지 사이드바')).toBeInTheDocument();
    expect(screen.getByLabelText('자산 탭')).toBeInTheDocument();
    expect(screen.getByLabelText('거래내역 탭')).toBeInTheDocument();
  });

  test('기본적으로 자산 탭이 활성화되어 있다.', () => {
    expect(screen.getByLabelText('자산 탭 콘텐츠')).toBeInTheDocument();
    expect(screen.getByText('투모로우 177-01-075884')).toBeInTheDocument();
  });
});