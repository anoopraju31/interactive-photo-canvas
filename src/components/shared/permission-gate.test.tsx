import { render, screen, userEvent } from '@testing-library/react-native';
import { Text } from 'react-native';

import type { CameraPermissionStatus } from '@/hooks/use-camera-permission';

import { PermissionGate } from './permission-gate';

async function renderGate(status: CameraPermissionStatus) {
  const onRequest = jest.fn();
  const onOpenSettings = jest.fn();
  await render(
    <PermissionGate
      status={status}
      onRequest={onRequest}
      onOpenSettings={onOpenSettings}
      icon="camera"
      title="Camera access needed"
      message="We use the camera to take your photo."
      blockedMessage="Turn on camera access in Settings."
      requestLabel="Allow camera"
    >
      <Text>Camera preview</Text>
    </PermissionGate>,
  );
  return { onRequest, onOpenSettings };
}

describe('PermissionGate', () => {
  it('renders children when granted', async () => {
    await renderGate('granted');

    expect(screen.getByText('Camera preview')).toBeOnTheScreen();
    expect(screen.queryByText('Camera access needed')).not.toBeOnTheScreen();
  });

  it('renders a blank screen while loading', async () => {
    await renderGate('loading');

    expect(screen.getByTestId('permission-gate-loading')).toBeOnTheScreen();
    expect(screen.queryByText('Camera preview')).not.toBeOnTheScreen();
    expect(screen.queryByRole('button')).not.toBeOnTheScreen();
  });

  it('asks for access when undetermined', async () => {
    const { onRequest } = await renderGate('undetermined');

    expect(screen.getByRole('header', { name: 'Camera access needed' })).toBeOnTheScreen();
    expect(screen.getByText('We use the camera to take your photo.')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Open settings' })).not.toBeOnTheScreen();

    await userEvent.press(screen.getByRole('button', { name: 'Allow camera' }));
    expect(onRequest).toHaveBeenCalled();
  });

  it('offers both the prompt and Settings when denied', async () => {
    const { onRequest, onOpenSettings } = await renderGate('denied');

    await userEvent.press(screen.getByRole('button', { name: 'Allow camera' }));
    await userEvent.press(screen.getByRole('button', { name: 'Open settings' }));

    expect(onRequest).toHaveBeenCalled();
    expect(onOpenSettings).toHaveBeenCalled();
    expect(screen.queryByText('Camera preview')).not.toBeOnTheScreen();
  });

  it('offers only Settings with the blocked message when blocked', async () => {
    const { onOpenSettings } = await renderGate('blocked');

    expect(screen.getByText('Turn on camera access in Settings.')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Allow camera' })).not.toBeOnTheScreen();

    await userEvent.press(screen.getByRole('button', { name: 'Open settings' }));
    expect(onOpenSettings).toHaveBeenCalled();
  });
});
