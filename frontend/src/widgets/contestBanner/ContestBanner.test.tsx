import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import ContestBanner from './index';

// Mock useNavigate
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

const createWrapper = () => {
  return ({ children }: { children: React.ReactNode }) => (
    <BrowserRouter>{children}</BrowserRouter>
  );
};

describe('ContestBanner', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  it('배너 이미지가 렌더링되어야 한다', () => {
    render(<ContestBanner />, { wrapper: createWrapper() });
    
    const bannerImage = screen.getByAltText('모의투자대회 배너');
    expect(bannerImage).toBeInTheDocument();
    expect(bannerImage).toHaveAttribute('src', '/banner.png');
  });


  it('배너 클릭 시 콘솔 로그가 출력되어야 한다', async () => {
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
    const user = userEvent.setup();
    
    render(<ContestBanner />, { wrapper: createWrapper() });
    
    const bannerImage = screen.getByAltText('모의투자대회 배너');
    await user.click(bannerImage);
    
    expect(consoleSpy).toHaveBeenCalledWith('모의투자대회 배너 클릭');
    
    consoleSpy.mockRestore();
  });

});
