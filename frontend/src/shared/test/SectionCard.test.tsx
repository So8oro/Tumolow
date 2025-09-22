import { render, screen } from '@testing-library/react';
import SectionCard from '@/shared/ui/SectionCard';

describe('SectionCard', () => {
  test('SectionCard 컴포넌트가 렌더링 된다.', () => {
    render(
      <SectionCard title="테스트 제목">
        <div>테스트 내용</div>
      </SectionCard>,
    );
    expect(screen.getByText('테스트 제목')).toBeInTheDocument();
    expect(screen.getByText('테스트 내용')).toBeInTheDocument();
  });
});
