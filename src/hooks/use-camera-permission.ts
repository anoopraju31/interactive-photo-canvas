import { useCameraPermissions, type PermissionResponse } from 'expo-camera';
import { useCallback, useEffect } from 'react';
import { AppState, Linking } from 'react-native';

/**
 * - `loading`: not checked yet
 * - `undetermined`: never asked
 * - `denied`: refused, but the system prompt can be shown again
 * - `blocked`: refused and the prompt can no longer be shown; only Settings can grant it
 * - `granted`
 */
export type CameraPermissionStatus = 'loading' | 'undetermined' | 'denied' | 'blocked' | 'granted';

export function toCameraPermissionStatus(
  permission: PermissionResponse | null,
): CameraPermissionStatus {
  if (!permission) return 'loading';
  if (permission.granted) return 'granted';
  if (permission.status === 'undetermined') return 'undetermined';
  return permission.canAskAgain ? 'denied' : 'blocked';
}

export type CameraPermission = {
  status: CameraPermissionStatus;
  /** Shows the system prompt. */
  request: () => Promise<void>;
  /** Opens this app's page in the system Settings. */
  openSettings: () => Promise<void>;
};

/**
 * Camera permission state for the permission gate (FR-1, FR-2).
 * Re-checks when the app returns to the foreground, so granting or revoking access in Settings
 * takes effect without a restart (NFR-4).
 */
export function useCameraPermission(): CameraPermission {
  const [permission, requestPermission, getPermission] = useCameraPermissions();

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        getPermission().catch((error: unknown) => {
          console.warn('Could not refresh camera permission', error);
        });
      }
    });
    return () => subscription.remove();
  }, [getPermission]);

  const request = useCallback(async () => {
    try {
      await requestPermission();
    } catch (error) {
      console.warn('Could not request camera permission', error);
    }
  }, [requestPermission]);

  const openSettings = useCallback(async () => {
    try {
      await Linking.openSettings();
    } catch (error) {
      console.warn('Could not open Settings', error);
    }
  }, []);

  return { status: toCameraPermissionStatus(permission), request, openSettings };
}
