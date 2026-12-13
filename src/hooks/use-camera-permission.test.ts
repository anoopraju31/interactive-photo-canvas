import { act, renderHook } from '@testing-library/react-native';
import { useCameraPermissions, type PermissionResponse } from 'expo-camera';
import { AppState, Linking, type AppStateStatus } from 'react-native';

import { toCameraPermissionStatus, useCameraPermission } from './use-camera-permission';

jest.mock('expo-camera', () => ({ useCameraPermissions: jest.fn() }));

const mockUseCameraPermissions = jest.mocked(useCameraPermissions);

type ResponseOverrides = {
  /** `PermissionStatus` is an enum of these strings; importing it would load the native module. */
  status?: 'undetermined' | 'granted' | 'denied';
  granted?: boolean;
  canAskAgain?: boolean;
};

function response(overrides: ResponseOverrides): PermissionResponse {
  return {
    status: 'undetermined',
    granted: false,
    canAskAgain: true,
    expires: 'never',
    ...overrides,
  } as unknown as PermissionResponse;
}

describe('toCameraPermissionStatus', () => {
  it.each([
    [null, 'loading'],
    [response({ status: 'undetermined' }), 'undetermined'],
    [response({ status: 'granted', granted: true }), 'granted'],
    [response({ status: 'denied', canAskAgain: true }), 'denied'],
    [response({ status: 'denied', canAskAgain: false }), 'blocked'],
  ] as const)('maps %o to %s', (permission, expected) => {
    expect(toCameraPermissionStatus(permission as PermissionResponse | null)).toBe(expected);
  });
});

describe('useCameraPermission', () => {
  const request = jest.fn();
  const get = jest.fn();
  let appStateListener: ((state: AppStateStatus) => void) | undefined;
  const remove = jest.fn();

  beforeEach(() => {
    request.mockResolvedValue(response({ status: 'granted', granted: true }));
    get.mockResolvedValue(response({}));
    mockUseCameraPermissions.mockReturnValue([response({}), request, get]);
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, listener) => {
      appStateListener = listener;
      return { remove };
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
    appStateListener = undefined;
  });

  it('returns the mapped status', async () => {
    const { result } = await renderHook(() => useCameraPermission());

    expect(result.current.status).toBe('undetermined');
  });

  it('requests permission', async () => {
    const { result } = await renderHook(() => useCameraPermission());

    await act(() => result.current.request());

    expect(request).toHaveBeenCalledTimes(1);
  });

  it('does not throw when the request fails', async () => {
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    request.mockRejectedValue(new Error('no activity'));
    const { result } = await renderHook(() => useCameraPermission());

    await expect(act(() => result.current.request())).resolves.toBeUndefined();
  });

  it('opens the app settings', async () => {
    const openSettings = jest.spyOn(Linking, 'openSettings').mockResolvedValue();
    const { result } = await renderHook(() => useCameraPermission());

    await act(() => result.current.openSettings());

    expect(openSettings).toHaveBeenCalled();
  });

  it('re-checks the permission when the app becomes active', async () => {
    await renderHook(() => useCameraPermission());

    await act(async () => appStateListener?.('background'));
    expect(get).not.toHaveBeenCalled();

    await act(async () => appStateListener?.('active'));
    expect(get).toHaveBeenCalledTimes(1);
  });

  it('stops listening on unmount', async () => {
    const { unmount } = await renderHook(() => useCameraPermission());

    await unmount();

    expect(remove).toHaveBeenCalled();
  });
});
