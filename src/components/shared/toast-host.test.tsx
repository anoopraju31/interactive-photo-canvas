import { act, render, screen } from '@testing-library/react-native';

import { useToastStore } from '@/store/toast';

import { TOAST_DURATION_MS, ToastHost } from './toast-host';

describe('ToastHost', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    useToastStore.setState({ toast: null });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('renders nothing without a toast', async () => {
    await render(<ToastHost />);

    expect(screen.queryByRole('alert')).not.toBeOnTheScreen();
  });

  it('shows the current toast and hides it after the duration', async () => {
    await render(<ToastHost />);

    await act(async () => {
      useToastStore.getState().show('Saved to gallery', 'success');
    });
    expect(screen.getByText('Saved to gallery')).toBeOnTheScreen();

    await act(async () => {
      jest.advanceTimersByTime(TOAST_DURATION_MS);
    });
    expect(useToastStore.getState().toast).toBeNull();
  });

  it('restarts the timer when a new toast replaces the current one', async () => {
    await render(<ToastHost />);

    await act(async () => {
      useToastStore.getState().show('First');
    });
    await act(async () => {
      jest.advanceTimersByTime(TOAST_DURATION_MS - 500);
      useToastStore.getState().show('Second');
    });
    await act(async () => {
      jest.advanceTimersByTime(TOAST_DURATION_MS - 500);
    });

    expect(useToastStore.getState().toast?.message).toBe('Second');
  });
});
