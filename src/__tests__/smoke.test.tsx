import { render, screen } from '@testing-library/react-native';

import { CameraScreen } from '@/components/screens/camera-screen';

// Smoke test for the Jest + RNTL setup. Remove once real tests exist (Step 10).
describe('test setup', () => {
  it('renders a screen through the @/ alias', async () => {
    await render(<CameraScreen />);

    expect(screen.getByText('Camera')).toBeOnTheScreen();
  });
});
