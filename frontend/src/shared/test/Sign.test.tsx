import Sign from '@/shared/ui/Sign';
import { render, screen } from '@testing-library/react';

describe('Sign', () => {
  test('should return the correct sign', () => {
    render(<Sign type="minus" />);
    expect(screen.getByLabelText('마이너스')).toBeInTheDocument();
  });
  test('should return the correct sign', () => {
    render(<Sign type="plus" />);
    expect(screen.getByLabelText('플러스')).toBeInTheDocument();
  });
});
