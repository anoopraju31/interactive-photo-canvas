import { render, screen } from '@testing-library/react-native';

import Index from '@/app/index';

// Smoke test for the Jest + RNTL setup. Replace once real tests exist.
describe('test setup', () => {
  it('renders a component through the @/ alias', async () => {
    await render(<Index />);

    expect(screen.getByText('Interactive Photo Canvas')).toBeOnTheScreen();
  });
});
