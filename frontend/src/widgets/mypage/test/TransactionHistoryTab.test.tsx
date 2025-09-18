import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import MyPage from '../index';

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

describe('거래내역 탭', () => {
  beforeEach(() => {
    render(
      <BrowserRouter>
        <MyPage />
      </BrowserRouter>
    );
  });

  test('거래내역 탭을 클릭하면 빈 화면이 표시된다.', () => {
    const 거래내역Tab = screen.getByLabelText('거래내역 탭');
    fireEvent.click(거래내역Tab);
    
    expect(screen.getByText('거래내역이 없습니다.')).toBeInTheDocument();
  });

  test('거래내역 탭 콘텐츠가 렌더링된다.', () => {
    const 거래내역Tab = screen.getByLabelText('거래내역 탭');
    fireEvent.click(거래내역Tab);
    
    expect(screen.getByLabelText('거래내역 탭 콘텐츠')).toBeInTheDocument();
  });
});