import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import RealtimeChartTabs from '@/widgets/realtimechart/ui/RealtimeChartTabs';

describe('RealtimeChartTab', () => {
    test('탭 버튼들이 렌더링 된다.', () => {
        render(<RealtimeChartTabs selectedTab="거래대금" onChange={() => {}} />);
        expect(screen.getByRole('tab', { name: '거래대금' })).toBeInTheDocument();
        expect(screen.getByRole('tab', { name: '거래량' })).toBeInTheDocument();
        expect(screen.getByRole('tab', { name: '급상승' })).toBeInTheDocument();
        expect(screen.getByRole('tab', { name: '급하락' })).toBeInTheDocument();
    });
    
    test('탭 클릭 시 해당 탭이 선택된다.', async () => {
        render(<RealtimeChartTabs selectedTab="거래대금" onChange={() => {}} />);
        const user = userEvent.setup();

        const tab = screen.getByRole('tab', { name: '거래대금' });
        await user.click(tab);
        expect(tab).toHaveAttribute('aria-selected', 'true');
    });
});