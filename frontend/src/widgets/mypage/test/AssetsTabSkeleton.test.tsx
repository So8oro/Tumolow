import { render, screen } from '@testing-library/react';
import AssetsTabSkeleton from '@/widgets/mypage/ui/AssetsTabSkeleton';

describe('AssetsTabSkeleton', () => {
  test('스켈레톤 컴포넌트가 렌더링된다.', () => {
    render(<AssetsTabSkeleton />);
    
    expect(screen.getByLabelText('자산 탭 스켈레톤')).toBeInTheDocument();
  });

  test('계좌 정보 스켈레톤이 표시된다.', () => {
    render(<AssetsTabSkeleton />);
    
    expect(screen.getByText('투모로우 177-01-075884')).toBeInTheDocument();
  });

  test('보유 자산 스켈레톤이 표시된다.', () => {
    render(<AssetsTabSkeleton />);
    
    expect(screen.getByText('보유 자산')).toBeInTheDocument();
    expect(screen.getByText('보유주식')).toBeInTheDocument();
    expect(screen.getByText('예수금')).toBeInTheDocument();
  });

  test('보유 종목 스켈레톤이 표시된다.', () => {
    render(<AssetsTabSkeleton />);
    
    expect(screen.getByText('보유 종목')).toBeInTheDocument();
  });

  test('스켈레톤 애니메이션이 적용된다.', () => {
    render(<AssetsTabSkeleton />);
    
    // animate-pulse 클래스가 적용된 요소들 확인
    const pulseElements = document.querySelectorAll('.animate-pulse');
    expect(pulseElements.length).toBeGreaterThan(0);
  });

  test('보유 종목 스켈레톤에 로고 영역이 포함된다.', () => {
    render(<AssetsTabSkeleton />);
    
    // 로고 영역을 나타내는 스켈레톤 요소 확인
    const logoSkeletons = document.querySelectorAll('.w-10.h-10.rounded-lg.bg-gray-200.animate-pulse');
    expect(logoSkeletons.length).toBe(8); // 8개의 보유종목 스켈레톤
  });

  test('스켈레톤 구조가 실제 콘텐츠와 일치한다.', () => {
    render(<AssetsTabSkeleton />);
    
    // 자산 정보 영역
    expect(screen.getByText('투모로우 177-01-075884')).toBeInTheDocument();
    
    // 보유 자산 영역
    expect(screen.getByText('보유 자산')).toBeInTheDocument();
    expect(screen.getByText('보유주식')).toBeInTheDocument();
    expect(screen.getByText('예수금')).toBeInTheDocument();
    
    // 보유 종목 영역
    expect(screen.getByText('보유 종목')).toBeInTheDocument();
  });

  test('스켈레톤이 접근성을 고려하여 렌더링된다.', () => {
    render(<AssetsTabSkeleton />);
    
    // role="status"가 설정되어 있는지 확인
    expect(screen.getByRole('status')).toBeInTheDocument();
    
    // aria-label이 설정되어 있는지 확인
    expect(screen.getByLabelText('자산 탭 스켈레톤')).toBeInTheDocument();
  });
});
